import { ArrowRight, CalendarDays, Check, CheckSquare, IndianRupee, Target } from 'lucide-react'
import { Link } from 'react-router'
import { useState, type FormEvent } from 'react'
import EmptyState from '../components/EmptyState'
import useHabits from '../hooks/useHabits'
import useTasks from '../hooks/useTasks'
import useFinance from '../hooks/useFinance'
import useSettings from '../hooks/useSettings'
import {
  greetingIcon,
} from '../data/dashboard'
import SummaryCard from '../components/SummaryCard'
import type { Task } from '../types/task'
import { formatPaise } from '../utils/finance'
import {
  getAverageHabitCompletion,
  getBestStreak,
  getCurrentStreak,
  getDailyHabitCompletion,
  getLastNDates,
} from '../utils/habits'
import { getLocalDateString } from '../utils/localDate'

const priorityRank = { High: 0, Medium: 1, Low: 2 }

function getDueGroup(task: Task, today: string) {
  if (task.dueDate && task.dueDate < today) return 0
  if (task.dueDate === today) return 1
  return 2
}

function formatDueDate(value: string) {
  const [year, month, day] = value.split('-').map(Number)
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' })
    .format(new Date(year, month - 1, day))
}

function formatWeekday(value: string) {
  const [year, month, day] = value.split('-').map(Number)
  return new Intl.DateTimeFormat('en', { weekday: 'short' }).format(new Date(year, month - 1, day))
}

function getTimeGreeting(date = new Date()) {
  if (date.getHours() < 12) return 'Good morning'
  if (date.getHours() < 17) return 'Good afternoon'
  return 'Good evening'
}

function FinanceSummaryCard({
  balancePaise,
  incomePaise,
  expensesPaise,
  budgetPaise,
  hasTransactions,
}: {
  balancePaise: number
  incomePaise: number
  expensesPaise: number
  budgetPaise: number | undefined
  hasTransactions: boolean
}) {
  return (
    <article className="rounded-2xl border border-white/[0.06] bg-card p-5 transition-colors hover:border-white/[0.1] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[12px] font-medium text-zinc-400">This month&apos;s balance</p>
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
          <IndianRupee aria-hidden="true" size={17} strokeWidth={1.8} />
        </span>
      </div>
      {hasTransactions ? (
        <>
          <p className="mt-3 text-[26px] font-semibold leading-none tracking-tight text-zinc-100">
            {formatPaise(balancePaise)}
          </p>
          <div className="mt-3 space-y-1 text-[11px] text-zinc-400">
            <p className="flex justify-between gap-2">
              <span>Income</span>
              <span className="text-zinc-300">{formatPaise(incomePaise)}</span>
            </p>
            <p className="flex justify-between gap-2">
              <span>Expenses</span>
              <span className="text-zinc-300">{formatPaise(expensesPaise)}</span>
            </p>
          </div>
          <p className="mt-3 border-t border-white/[0.06] pt-3 text-[11px] font-medium text-zinc-400">
            {budgetPaise === undefined
              ? 'No budget set'
              : `${Math.round((expensesPaise / budgetPaise) * 100)}% of monthly budget used`}
          </p>
        </>
      ) : (
        <div className="mt-3 border-t border-white/[0.06] pt-3">
          <p className="text-[11px] text-zinc-400">No transactions this month</p>
          <Link
            to="/finance"
            className="mt-2 inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-[11px] font-medium text-accent transition hover:bg-accent/10 hover:text-accent/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Add transactions <ArrowRight aria-hidden="true" size={13} />
          </Link>
        </div>
      )}
    </article>
  )
}

export default function OverviewPage() {
  const GreetingIcon = greetingIcon
  const today = getLocalDateString()
  const { settings, storageWarning, saveDisplayName } = useSettings()
  const [namePromptDismissed, setNamePromptDismissed] = useState(false)
  const [namePromptValue, setNamePromptValue] = useState('')
  const [namePromptError, setNamePromptError] = useState('')
  const { habits } = useHabits()
  const { tasks, toggleTask } = useTasks()
  const { transactions, budgets } = useFinance()
  const weeklyDates = getLastNDates(7, today)
  const weeklyHabitCompletion = getDailyHabitCompletion(habits, weeklyDates)
  const weeklyHabitAverage = getAverageHabitCompletion(weeklyHabitCompletion)
  const habitCompletionDates = [...new Set(habits.flatMap((habit) => habit.completedDates))]
  const habitCurrentStreak = getCurrentStreak(habitCompletionDates, today)
  const habitBestStreak = getBestStreak(habitCompletionDates, today)
  const habitsDoneToday = habits.filter((habit) => habit.completedDates.includes(today)).length
  const currentMonth = today.slice(0, 7)
  const monthTransactions = transactions.filter((transaction) => transaction.date.slice(0, 7) === currentMonth)
  const incomePaise = monthTransactions
    .filter((transaction) => transaction.type === 'Income')
    .reduce((sum, transaction) => sum + transaction.amountPaise, 0)
  const expensesPaise = monthTransactions
    .filter((transaction) => transaction.type === 'Expense')
    .reduce((sum, transaction) => sum + transaction.amountPaise, 0)
  const financeSummary = {
    balancePaise: incomePaise - expensesPaise,
    incomePaise,
    expensesPaise,
    budgetPaise: budgets[currentMonth],
    hasTransactions: monthTransactions.length > 0,
  }
  const activeTasks = tasks.filter((task) => !task.completed)
  const completedTasks = tasks.length - activeTasks.length
  const taskSummary = {
    label: 'Tasks completed',
    value: String(completedTasks),
    detail: `of ${tasks.length} total tasks`,
    change: `${activeTasks.length} active tasks`,
    tone: 'accent' as const,
  }
  const focusTasks = [...activeTasks]
    .sort((left, right) => {
      const dueGroupDifference = getDueGroup(left, today) - getDueGroup(right, today)
      if (dueGroupDifference !== 0) return dueGroupDifference

      const priorityDifference = priorityRank[left.priority] - priorityRank[right.priority]
      if (priorityDifference !== 0) return priorityDifference

      if (left.dueDate && right.dueDate) return left.dueDate.localeCompare(right.dueDate)
      if (left.dueDate) return -1
      if (right.dueDate) return 1
      return left.title.localeCompare(right.title)
    })
    .slice(0, 3)

  const handleSaveNamePrompt = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedName = namePromptValue.trim()
    if (!trimmedName || trimmedName.toLocaleLowerCase() === 'guest') {
      setNamePromptError('Enter a name other than Guest.')
      return
    }

    if (saveDisplayName(trimmedName)) {
      setNamePromptError('')
      setNamePromptDismissed(true)
    } else {
      setNamePromptError(storageWarning ?? 'Your name could not be saved.')
    }
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-medium text-accent">
            <GreetingIcon aria-hidden="true" size={14} />
            A little more intentional, every day
          </p>
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-100 sm:text-[28px]">
            {getTimeGreeting()}, {settings.displayName || 'Guest'}
          </h2>
          <p className="mt-2 text-sm text-zinc-400">A clear view of your goals, habits, and momentum.</p>
          {!settings.displayName && !namePromptDismissed && (
            <div className="mt-4 max-w-lg rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-medium text-zinc-300">Add your name for a personal greeting</p>
                <button
                  type="button"
                  onClick={() => setNamePromptDismissed(true)}
                  className="min-h-8 shrink-0 rounded-md px-2 text-xs text-zinc-400 transition hover:bg-white/[0.06] hover:text-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  Dismiss
                </button>
              </div>
              <form onSubmit={handleSaveNamePrompt} className="mt-2 flex flex-col gap-2 sm:flex-row">
                <label htmlFor="overview-display-name" className="sr-only">Your name</label>
                <input
                  id="overview-display-name"
                  autoComplete="given-name"
                  value={namePromptValue}
                  onChange={(event) => {
                    setNamePromptValue(event.target.value)
                    setNamePromptError('')
                  }}
                  className="min-h-10 min-w-0 flex-1 rounded-lg border border-white/[0.08] bg-background px-3 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-400 focus:border-accent/60 focus:ring-2 focus:ring-accent/20"
                  placeholder="Your name"
                  aria-invalid={Boolean(namePromptError)}
                  aria-describedby={namePromptError ? 'overview-name-error' : undefined}
                />
                <button
                  type="submit"
                  className="min-h-10 rounded-lg bg-accent px-4 text-sm font-medium text-white transition hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  Save
                </button>
              </form>
              {namePromptError && (
                <p id="overview-name-error" role="alert" className="mt-2 text-xs text-red-300">
                  {namePromptError}
                </p>
              )}
            </div>
          )}
        </div>
        <span className="w-fit rounded-full border border-white/[0.07] bg-white/[0.025] px-3 py-1.5 text-[11px] text-zinc-400">
          Your personal overview
        </span>
      </section>

      <section aria-label="Life summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label={taskSummary.label}
          value={taskSummary.value}
          detail={taskSummary.detail}
          change={taskSummary.change}
          icon={CheckSquare}
          tone={taskSummary.tone}
        />
        <SummaryCard
          label="Habit streak"
          value={`${habitCurrentStreak} ${habitCurrentStreak === 1 ? 'day' : 'days'}`}
          detail={habits.length === 0
            ? 'No habits added yet'
            : `your best is ${habitBestStreak} ${habitBestStreak === 1 ? 'day' : 'days'}`}
          change={habits.length === 0
            ? 'Build a daily rhythm'
            : `${habitsDoneToday} of ${habits.length} habits done today`}
          icon={Target}
          tone="blue"
        />
        <FinanceSummaryCard {...financeSummary} />
        <SummaryCard
          label="Weekly habit completion"
          value={weeklyHabitAverage === null ? '—' : `${Math.round(weeklyHabitAverage)}%`}
          detail={weeklyHabitAverage === null ? 'No habits to track this week' : 'average daily completion'}
          change={weeklyHabitAverage === null
            ? 'Add a habit to see your progress'
            : `${habitsDoneToday} of ${habits.length} habits done today`}
          icon={Target}
          tone="blue"
        />
      </section>

      <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <section className="rounded-2xl border border-white/[0.06] bg-card p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">Today’s focus</h3>
              <p className="mt-1 text-xs text-zinc-400">Small steps add up to meaningful progress.</p>
            </div>
            <Link to="/tasks" className="flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-medium text-zinc-400 transition hover:bg-white/[0.04] hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
              View tasks <ArrowRight aria-hidden="true" size={13} />
            </Link>
          </div>
          {focusTasks.length > 0 ? (
            <ul className="divide-y divide-white/[0.06]">
              {focusTasks.map((task) => (
                <li key={task.id} className="flex items-center gap-3 py-3.5 first:pt-1 last:pb-1">
                  <button
                    type="button"
                    aria-label={`Mark ${task.title} complete`}
                    onClick={() => toggleTask(task.id)}
                    className="grid size-[18px] shrink-0 place-items-center rounded-full border border-zinc-700 text-transparent transition hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <Check aria-hidden="true" size={11} strokeWidth={2.5} />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-zinc-200">{task.title}</p>
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-zinc-400">
                      <CalendarDays aria-hidden="true" size={11} />
                      {task.dueDate ? formatDueDate(task.dueDate) : 'No due date'}
                    </p>
                  </div>
                  <span className="inline-flex rounded-md bg-white/[0.04] px-2 py-1 text-[10px] text-zinc-400">
                    {task.priority}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="You’re all caught up."
              description="Add a task whenever something new comes up."
              className="border-0 bg-transparent py-5"
              action={(
                <Link
                  to="/tasks"
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-medium text-accent transition hover:bg-accent/10 hover:text-accent/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  Add a task <ArrowRight aria-hidden="true" size={13} />
                </Link>
              )}
            />
          )}
        </section>

        <section className="rounded-2xl border border-white/[0.06] bg-card p-5 sm:p-6">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">Weekly habit completion</h3>
              <p className="mt-1 text-xs text-zinc-400">Daily completion for active habits</p>
            </div>
            <span className="rounded-lg bg-accent-blue/10 px-2 py-1 text-[11px] font-medium text-accent-blue">
              {weeklyHabitAverage === null ? 'No data' : `${Math.round(weeklyHabitAverage)}% avg`}
            </span>
          </div>
          {weeklyHabitAverage === null ? (
            <EmptyState
              title="No habit activity yet"
              description="Habit activity will appear here."
              className="mt-6 h-36"
            />
          ) : (
            <div
              className="mt-7 flex h-36 items-end justify-between gap-2 px-1"
              role="img"
              aria-label={`Weekly habit completion: ${weeklyHabitCompletion.map(({ date, completionPercent }) =>
                `${formatWeekday(date)} ${completionPercent === null ? 'no habits tracked' : `${Math.round(completionPercent)} percent`}`,
              ).join(', ')}`}
            >
              {weeklyHabitCompletion.map(({ date, completionPercent }) => {
                const weekday = formatWeekday(date)
                const isToday = date === today
                return (
                  <div key={date} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                    <div className="flex h-full w-full items-end rounded-t-md bg-white/[0.025]">
                      {completionPercent !== null ? (
                        <div
                          className={`w-full rounded-t-md transition-all ${isToday ? 'bg-accent' : 'bg-accent/35'}`}
                          style={{ height: `${completionPercent}%` }}
                        />
                      ) : (
                        <span className="mb-1 w-full text-center text-[10px] text-zinc-400">—</span>
                      )}
                    </div>
                    <span className={`text-[10px] ${isToday ? 'font-medium text-zinc-300' : 'text-zinc-400'}`}>
                      {weekday}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
          <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4">
            <span className="text-xs text-zinc-400">Weekly average</span>
            <span className="text-sm font-semibold text-zinc-200">
              {weeklyHabitAverage === null ? '—' : `${Math.round(weeklyHabitAverage)}%`}
            </span>
          </div>
        </section>
      </div>

      <section className="flex flex-col gap-3 rounded-2xl border border-accent/15 bg-accent/[0.045] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="text-sm font-medium text-zinc-200">
            {habitCurrentStreak > 0 ? 'You’re building a good rhythm.' : 'Make today a fresh start.'}
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            {habitCurrentStreak > 0
              ? habitsDoneToday > 0
                ? `Your current habit streak is ${habitCurrentStreak} ${habitCurrentStreak === 1 ? 'day' : 'days'}, including today’s check-in.`
                : `Your current habit streak is ${habitCurrentStreak} ${habitCurrentStreak === 1 ? 'day' : 'days'}. Check in today to keep it going.`
              : 'Choose a small habit and check it off to begin your streak.'}
          </p>
        </div>
        <span className="text-xs font-medium text-accent">
          {habitCurrentStreak > 0
            ? `${habitCurrentStreak} ${habitCurrentStreak === 1 ? 'day' : 'days'} streak`
            : habits.length === 0 ? 'No habits yet' : 'Start today'}
        </span>
      </section>
    </div>
  )
}
