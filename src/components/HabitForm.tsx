import { useRef, useState, type FormEvent } from 'react'
import type { Habit } from '../types/habit'

type HabitFormProps = {
  habit?: Habit
  onSave: (name: string) => void
  onCancel?: () => void
}

export default function HabitForm({ habit, onSave, onCancel }: HabitFormProps) {
  const [name, setName] = useState(habit?.name ?? '')
  const [nameError, setNameError] = useState('')
  const nameRef = useRef<HTMLInputElement>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) {
      setNameError('Enter a habit name.')
      nameRef.current?.focus()
      return
    }

    onSave(trimmedName)
    if (!habit) setName('')
  }

  const fieldClassName = 'mt-1.5 min-h-11 w-full rounded-lg border border-white/[0.08] bg-background px-3 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-400 focus:border-accent/60 focus:ring-2 focus:ring-accent/20'

  return (
    <form noValidate onSubmit={handleSubmit} className="rounded-2xl border border-white/[0.06] bg-card p-4 sm:p-5">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div>
          <label htmlFor="habit-name" className="text-xs font-medium text-zinc-300">Daily habit</label>
          <input
            ref={nameRef}
            id="habit-name"
            autoComplete="off"
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              if (nameError) setNameError('')
            }}
            placeholder="e.g. Take a short walk"
            required
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? 'habit-name-error' : undefined}
            className={`${fieldClassName} ${nameError ? 'border-red-400/70' : ''}`}
          />
          {nameError && <p id="habit-name-error" role="alert" className="mt-1 text-xs text-red-300">{nameError}</p>}
        </div>
        <div className="flex gap-2 sm:pb-0.5">
          <button
            type="submit"
            className="min-h-11 flex-1 rounded-lg bg-accent px-4 text-sm font-medium text-white transition hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:flex-none"
          >
            {habit ? 'Save changes' : 'Add habit'}
          </button>
          {habit && (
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
    </form>
  )
}
