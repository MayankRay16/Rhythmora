import { useRef, useState, type FormEvent } from 'react'
import { getLocalDateString } from '../utils/localDate'
import { formatPaiseInput, parseAmountToPaise } from '../utils/finance'
import { transactionTypes, type FinanceTransaction, type TransactionDraft, type TransactionType } from '../types/finance'

type TransactionFormProps = {
  transaction?: FinanceTransaction
  onSave: (draft: TransactionDraft) => void
  onCancel: () => void
}

export default function TransactionForm({ transaction, onSave, onCancel }: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>(transaction?.type ?? 'Expense')
  const [amount, setAmount] = useState(transaction ? formatPaiseInput(transaction.amountPaise) : '')
  const [category, setCategory] = useState(transaction?.category ?? '')
  const [date, setDate] = useState(transaction?.date ?? getLocalDateString())
  const [note, setNote] = useState(transaction?.note ?? '')
  const [error, setError] = useState('')
  const [categoryError, setCategoryError] = useState('')
  const [dateError, setDateError] = useState('')
  const amountRef = useRef<HTMLInputElement>(null)
  const categoryRef = useRef<HTMLInputElement>(null)
  const dateRef = useRef<HTMLInputElement>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!category.trim()) {
      setCategoryError('Enter a category.')
      categoryRef.current?.focus()
      return
    }

    const amountPaise = parseAmountToPaise(amount)
    if (amountPaise === null) {
      setError('Enter an amount greater than zero with no more than two decimal places.')
      amountRef.current?.focus()
      return
    }

    if (!date) {
      setDateError('Choose a transaction date.')
      dateRef.current?.focus()
      return
    }

    onSave({
      type,
      amountPaise,
      category: category.trim(),
      date,
      note: note.trim() || undefined,
    })
    if (!transaction) {
      setType('Expense')
      setAmount('')
      setCategory('')
      setDate(getLocalDateString())
      setNote('')
      setError('')
      setCategoryError('')
      setDateError('')
    }
  }

  const fieldClassName = 'mt-1.5 min-h-11 w-full rounded-lg border border-white/[0.08] bg-background px-3 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-400 focus:border-accent/60 focus:ring-2 focus:ring-accent/20'

  return (
    <form noValidate onSubmit={handleSubmit} className="rounded-2xl border border-white/[0.06] bg-card p-4 sm:p-5">
      <h3 className="mb-4 text-sm font-semibold text-zinc-100">
        {transaction ? 'Edit transaction' : 'Add transaction'}
      </h3>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[130px_minmax(130px,1fr)_minmax(130px,1fr)_160px_minmax(150px,1.2fr)_auto] lg:items-end">
        <div>
          <label htmlFor="transaction-type" className="text-xs font-medium text-zinc-300">Type</label>
          <select
            id="transaction-type"
            value={type}
            onChange={(event) => setType(event.target.value === 'Income' ? 'Income' : 'Expense')}
            className={fieldClassName}
          >
            {transactionTypes.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="transaction-amount" className="text-xs font-medium text-zinc-300">Amount (₹)</label>
          <input
            ref={amountRef}
            id="transaction-amount"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value)
              if (error) setError('')
            }}
            placeholder="0.00"
            required
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'transaction-amount-error' : undefined}
            className={`${fieldClassName} ${error ? 'border-red-400/70' : ''}`}
          />
        </div>
        <div>
          <label htmlFor="transaction-category" className="text-xs font-medium text-zinc-300">Category</label>
          <input
            ref={categoryRef}
            id="transaction-category"
            type="text"
            value={category}
            onChange={(event) => {
              setCategory(event.target.value)
              if (categoryError) setCategoryError('')
            }}
            placeholder="e.g. Groceries"
            required
            aria-invalid={Boolean(categoryError)}
            aria-describedby={categoryError ? 'transaction-category-error' : undefined}
            className={`${fieldClassName} ${categoryError ? 'border-red-400/70' : ''}`}
          />
          {categoryError && <p id="transaction-category-error" role="alert" className="mt-1 text-xs text-red-300">{categoryError}</p>}
        </div>
        <div>
          <label htmlFor="transaction-date" className="text-xs font-medium text-zinc-300">Date</label>
          <input
            ref={dateRef}
            id="transaction-date"
            type="date"
            value={date}
            onChange={(event) => {
              setDate(event.target.value)
              if (dateError) setDateError('')
            }}
            required
            aria-invalid={Boolean(dateError)}
            aria-describedby={dateError ? 'transaction-date-error' : undefined}
            className={`${fieldClassName} ${dateError ? 'border-red-400/70' : ''}`}
          />
          {dateError && <p id="transaction-date-error" role="alert" className="mt-1 text-xs text-red-300">{dateError}</p>}
        </div>
        <div>
          <label htmlFor="transaction-note" className="text-xs font-medium text-zinc-300">Note <span className="text-zinc-400">(optional)</span></label>
          <input
            id="transaction-note"
            type="text"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Add a note"
            className={fieldClassName}
          />
        </div>
        <div className="flex gap-2 lg:pb-0.5">
          <button
            type="submit"
            className="min-h-11 flex-1 rounded-lg bg-accent px-4 text-sm font-medium text-white transition hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:flex-none"
          >
            {transaction ? 'Save changes' : 'Add transaction'}
          </button>
          {transaction && (
            <button
              type="button"
              onClick={onCancel}
              className="min-h-11 rounded-lg border border-white/[0.08] px-3 text-sm text-zinc-300 transition hover:bg-white/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
      {error && <p id="transaction-amount-error" role="alert" className="mt-2 text-xs text-red-300">{error}</p>}
    </form>
  )
}
