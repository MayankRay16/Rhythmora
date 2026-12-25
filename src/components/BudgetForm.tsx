import { useRef, useState, type FormEvent } from 'react'
import { formatPaiseInput, parseAmountToPaise } from '../utils/finance'

type BudgetFormProps = {
  budgetPaise?: number
  onSave: (amountPaise?: number) => void
}

export default function BudgetForm({ budgetPaise, onSave }: BudgetFormProps) {
  const [amount, setAmount] = useState(budgetPaise ? formatPaiseInput(budgetPaise) : '')
  const [error, setError] = useState('')
  const amountRef = useRef<HTMLInputElement>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const amountPaise = parseAmountToPaise(amount)
    if (amountPaise === null) {
      setError('Enter a budget greater than zero with no more than two decimal places.')
      amountRef.current?.focus()
      return
    }

    onSave(amountPaise)
    setError('')
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="min-w-0 flex-1">
        <label htmlFor="monthly-budget" className="text-xs font-medium text-zinc-300">Monthly expense budget (₹)</label>
        <input
          ref={amountRef}
          id="monthly-budget"
          type="text"
          inputMode="decimal"
          value={amount}
          onChange={(event) => {
            setAmount(event.target.value)
            if (error) setError('')
          }}
          placeholder="e.g. 25000"
          required
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'monthly-budget-error' : undefined}
          className={`mt-1.5 min-h-11 w-full rounded-lg border bg-background px-3 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-400 focus:border-accent/60 focus:ring-2 focus:ring-accent/20 ${
            error ? 'border-red-400/70' : 'border-white/[0.08]'
          }`}
        />
        {error && <p id="monthly-budget-error" role="alert" className="mt-1 text-xs text-red-300">{error}</p>}
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          className="min-h-11 flex-1 rounded-lg bg-accent px-4 text-sm font-medium text-white transition hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:flex-none"
        >
          Set budget
        </button>
        {budgetPaise !== undefined && (
          <button
            type="button"
            onClick={() => onSave(undefined)}
            className="min-h-11 rounded-lg border border-white/[0.08] px-3 text-sm text-zinc-300 transition hover:bg-white/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Clear
          </button>
        )}
      </div>
    </form>
  )
}
