import { Check, Flame, Pencil, Target, Trash2 } from 'lucide-react'
import { useState } from 'react'
import HabitForm from '../components/HabitForm'
import useHabits from '../hooks/useHabits'
import type { Habit } from '../types/habit'
import { getLocalDateString } from '../utils/localDate'
import { getBestStreak, getCurrentStreak, getLastSevenDates } from '../utils/habits'

function formatHabitDay(value: string) {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function formatAccessibleDate(value: string) {
  return new Intl.DateTimeFormat('en', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(formatHabitDay(value))
}

export default function HabitsPage() {
  const { habits, storageWarning, addHabit, renameHabit, deleteHabit, toggleHabitDate } = useHabits()
  const [editingHabit, setEditingHabit] = useState<Habit | undefined>()
  const today = getLocalDateString()
  const lastSevenDates = getLastSevenDates(today)
  const completedToday = habits.filter((habit) => habit.completedDates.includes(today)).length

  const handleSave = (name: string) => {
    if (editingHabit) {
      renameHabit(editingHabit.id, name)
      setEditingHabit(undefined)
    } else {
      addHabit(name)
    }
  }

  const handleDelete = (habit: Habit) => {
    if (window.confirm(`Delete "${habit.name}" and its history? This action cannot be undone.`)) {
      deleteHabit(habit.id)
      if (editingHabit?.id === habit.id) setEditingHabit(undefined)
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-medium text-accent">
            <Target aria-hidden="true" size={14} />
            Small steps, steady progress
          </p>
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-100 sm:text-[28px]">Habits</h2>
          <p className="mt-2 text-sm text-zinc-500">
            {habits.length} daily {habits.length === 1 ? 'habit' : 'habits'} · {completedToday} done today
          </p>
        </div>
      </section>

      {storageWarning && (
        <p role="alert" className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-4 py-3 text-sm text-amber-200">
          {storageWarning}
        </p>
      )}

      <HabitForm
        key={editingHabit?.id ?? 'new'}
        habit={editingHabit}
        onSave={handleSave}
        onCancel={() => setEditingHabit(undefined)}
      />

      {habits.length > 0 ? (
        <ul aria-label="Daily habits" className="space-y-3">
          {habits.map((habit) => {
            const currentStreak = getCurrentStreak(habit.completedDates, today)
            const bestStreak = getBestStreak(habit.completedDates, today)

            return (
              <li key={habit.id} className="rounded-2xl border border-white/[0.06] bg-card p-4 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1">
                    <h3 className="break-words text-sm font-semibold text-zinc-100">{habit.name}</h3>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-accent/10 px-2 py-1 text-[10px] font-medium text-accent">
                        <Flame aria-hidden="true" size={11} />
                        {currentStreak} {currentStreak === 1 ? 'day' : 'days'} current streak
                      </span>
                      <span className="rounded-md bg-white/[0.05] px-2 py-1 text-[10px] font-medium text-zinc-400">
                        Best: {bestStreak} {bestStreak === 1 ? 'day' : 'days'}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Rename ${habit.name}`}
                      onClick={() => setEditingHabit(habit)}
                      className="grid size-9 place-items-center rounded-lg text-zinc-500 transition hover:bg-white/[0.05] hover:text-zinc-200 focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <Pencil aria-hidden="true" size={15} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${habit.name}`}
                      onClick={() => handleDelete(habit)}
                      className="grid size-9 place-items-center rounded-lg text-zinc-500 transition hover:bg-red-400/10 hover:text-red-300 focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <Trash2 aria-hidden="true" size={15} />
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-7 gap-1.5 border-t border-white/[0.06] pt-4 sm:gap-2">
                  {lastSevenDates.map((date) => {
                    const isCompleted = habit.completedDates.includes(date)
                    const isToday = date === today
                    const beforeCreated = habit.createdAt !== undefined && date < habit.createdAt
                    const day = formatHabitDay(date)
                    const weekday = new Intl.DateTimeFormat('en', { weekday: 'short' }).format(day)
                    const dateNumber = new Intl.DateTimeFormat('en', { day: 'numeric' }).format(day)
                    const dateLabel = formatAccessibleDate(date)

                    return (
                      <div key={date} className="flex min-w-0 flex-col items-center gap-1.5">
                        <span className={`text-[10px] ${isToday ? 'font-semibold text-accent' : 'text-zinc-500'}`}>
                          {weekday}
                        </span>
                        <button
                          type="button"
                          aria-label={beforeCreated
                            ? `${habit.name} was added after ${dateLabel}`
                            : `Mark ${habit.name} ${isCompleted ? 'not done' : 'done'} for ${dateLabel}`}
                          aria-pressed={isCompleted}
                          disabled={beforeCreated}
                          onClick={() => toggleHabitDate(habit.id, date)}
                          className={`grid size-8 place-items-center rounded-lg border text-[11px] font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:size-9 ${
                            beforeCreated
                              ? 'cursor-not-allowed border-white/[0.04] text-zinc-700'
                              : isCompleted
                                ? 'border-accent bg-accent text-white'
                                : 'border-white/[0.08] bg-white/[0.02] text-zinc-400 hover:border-accent/50 hover:text-zinc-200'
                          }`}
                        >
                          {isCompleted ? <Check aria-hidden="true" size={14} strokeWidth={2.5} /> : dateNumber}
                        </button>
                        <span className={`text-[9px] ${isToday ? 'font-medium text-zinc-300' : 'text-zinc-600'}`}>
                          {isToday ? 'Today' : dateNumber}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <section className="grid min-h-64 place-items-center rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.015] px-5 py-10 text-center">
          <div className="max-w-sm">
            <span className="mx-auto grid size-12 place-items-center rounded-xl bg-accent/10 text-accent">
              <Target aria-hidden="true" size={21} />
            </span>
            <h3 className="mt-4 text-sm font-semibold text-zinc-200">Start with one small habit</h3>
            <p className="mt-1.5 text-sm text-zinc-500">
              Add a daily habit above, then check in each day. You can update any of the last seven days.
            </p>
          </div>
        </section>
      )}
    </div>
  )
}
