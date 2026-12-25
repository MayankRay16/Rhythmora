import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { BarChart3, IndianRupee, Target } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import SummaryCard from '../components/SummaryCard'
import useFinance from '../hooks/useFinance'
import useHabits from '../hooks/useHabits'
import useTasks from '../hooks/useTasks'
import { formatPaise } from '../utils/finance'
import { getAverageHabitCompletion, getDailyHabitCompletion, getLastNDates } from '../utils/habits'
import { getLocalDateString } from '../utils/localDate'

type RangeDays = 7 | 30

const tooltipStyle = {
  backgroundColor: 'var(--color-card)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '10px',
  color: '#f4f4f5',
  fontSize: '12px',
}

function formatShortDate(value: string) {
  const [year, month, day] = value.split('-').map(Number)
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' })
    .format(new Date(year, month - 1, day))
}

function MetricCard({
  label,
  value,
  detail,
  change,
  icon: Icon,
  tone,
}: {
  label: string
  value: string
  detail: string
  change: string
  icon: typeof BarChart3
  tone: 'accent' | 'blue'
}) {
  return (
    <SummaryCard
      label={label}
      value={value}
      detail={detail}
      change={change}
      icon={Icon}
      tone={tone}
    />
  )
}

function ChartCard({
  title,
  detail,
  children,
}: {
  title: string
  detail: string
  children: ReactNode
}) {
  return (
    <section className="rounded-2xl border border-white/[0.06] bg-card p-5 sm:p-6">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-zinc-100">{title}</h3>
        <p className="mt-1 text-xs text-zinc-500">{detail}</p>
      </div>
      {children}
    </section>
  )
}

function EmptyChart({ message, detail }: { message: string; detail: string }) {
  return (
    <div className="grid h-64 place-items-center rounded-xl border border-dashed border-white/[0.07] px-4 text-center">
      <div>
        <p className="text-sm font-medium text-zinc-300">{message}</p>
        <p className="mt-1 text-xs text-zinc-500">{detail}</p>
      </div>
    </div>
  )
}

export default function AnalyticsPage() {
  const [rangeDays, setRangeDays] = useState<RangeDays>(7)
  const today = getLocalDateString()
  const dates = getLastNDates(rangeDays, today)
  const dateSet = new Set(dates)
  const { tasks, storageWarning: taskStorageWarning } = useTasks()
  const { habits, storageWarning: habitStorageWarning } = useHabits()
  const { transactions, storageWarning: financeStorageWarning } = useFinance()
  const habitCompletion = getDailyHabitCompletion(habits, dates)
  const averageHabitCompletion = getAverageHabitCompletion(habitCompletion)

  const taskCounts = new Map(dates.map((date) => [date, 0]))
  for (const task of tasks) {
    if (task.completed && task.completedAt && dateSet.has(task.completedAt)) {
      taskCounts.set(task.completedAt, (taskCounts.get(task.completedAt) ?? 0) + 1)
    }
  }

  const financeTotals = new Map(dates.map((date) => [date, { incomePaise: 0, expensesPaise: 0 }]))
  for (const transaction of transactions) {
    const totals = financeTotals.get(transaction.date)
    if (!totals) continue
    if (transaction.type === 'Income') totals.incomePaise += transaction.amountPaise
    else totals.expensesPaise += transaction.amountPaise
  }

  const chartData = dates.map((date, index) => {
    const totals = financeTotals.get(date)
    const completion = habitCompletion[index]
    return {
      date,
      shortDate: formatShortDate(date),
      taskCount: taskCounts.get(date) ?? 0,
      habitCompletionPercent: completion.completionPercent,
      incomePaise: totals?.incomePaise ?? 0,
      expensesPaise: totals?.expensesPaise ?? 0,
    }
  })
  const completedTasksInRange = chartData.reduce((sum, day) => sum + day.taskCount, 0)
  const netBalancePaise = chartData.reduce((sum, day) => sum + day.incomePaise - day.expensesPaise, 0)
  const hasTaskCompletions = completedTasksInRange > 0
  const hasHabitData = averageHabitCompletion !== null
  const hasFinanceData = transactions.some((transaction) => dateSet.has(transaction.date))
  const storageWarnings = [...new Set([
    taskStorageWarning,
    habitStorageWarning,
    financeStorageWarning,
  ].filter((warning): warning is string => warning !== null))]

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-medium text-accent">
            <BarChart3 aria-hidden="true" size={14} />
            See your progress clearly
          </p>
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-100 sm:text-[28px]">Analytics</h2>
          <p className="mt-2 text-sm text-zinc-500">A real view of your tasks, habits, and finances.</p>
        </div>
        <div>
          <label htmlFor="analytics-range" className="mb-1.5 block text-xs font-medium text-zinc-400">Date range</label>
          <select
            id="analytics-range"
            value={rangeDays}
            onChange={(event) => setRangeDays(event.target.value === '30' ? 30 : 7)}
            className="min-h-10 rounded-lg border border-white/[0.08] bg-card px-3 text-sm text-zinc-200 outline-none focus:border-accent/60 focus:ring-2 focus:ring-accent/20"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
          </select>
        </div>
      </section>

      {storageWarnings.map((warning) => (
        <p key={warning} role="alert" className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-4 py-3 text-sm text-amber-200">
          {warning}
        </p>
      ))}

      <section aria-label={`Summary for the last ${rangeDays} days`} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          label="Tasks completed"
          value={String(completedTasksInRange)}
          detail={`in the last ${rangeDays} days`}
          change={hasTaskCompletions ? 'Dated completions only' : 'No dated completions'}
          icon={BarChart3}
          tone="blue"
        />
        <MetricCard
          label="Average habit completion"
          value={hasHabitData ? `${Math.round(averageHabitCompletion)}%` : '—'}
          detail={hasHabitData ? `daily average over ${rangeDays} days` : 'No habits to track in this range'}
          change={hasHabitData ? 'Based on active habits each day' : 'Add habits to see progress'}
          icon={Target}
          tone="blue"
        />
        <MetricCard
          label="Net balance"
          value={formatPaise(netBalancePaise)}
          detail={`income minus expenses · last ${rangeDays} days`}
          change={hasFinanceData ? 'From recorded transactions' : 'No transactions in this range'}
          icon={IndianRupee}
          tone="accent"
        />
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <ChartCard title="Tasks completed per day" detail={`Last ${rangeDays} days`}>
          {hasTaskCompletions ? (
            <div
              role="img"
              aria-label={`Tasks completed per day, last ${rangeDays} days`}
              className="h-64 w-full"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, bottom: 4, left: -20 }}>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis
                    dataKey="shortDate"
                    interval={rangeDays === 30 ? 4 : 0}
                    tick={{ fill: '#71717a', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#71717a', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    labelFormatter={(_, payload) => payload[0]?.payload.date ?? ''}
                    formatter={(value) => [Number(value), 'Tasks completed']}
                    contentStyle={tooltipStyle}
                    cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                  />
                  <Bar dataKey="taskCount" name="Tasks completed" fill="var(--color-accent)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyChart
              message="No dated task completions"
              detail="New completions will appear here. Older tasks are not assigned dates."
            />
          )}
        </ChartCard>

        <ChartCard title="Daily habit completion" detail="Percentage of habits active on each day">
          {hasHabitData ? (
            <div
              role="img"
              aria-label={`Daily habit completion percentage, last ${rangeDays} days`}
              className="h-64 w-full"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 8, bottom: 4, left: -12 }}>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis
                    dataKey="shortDate"
                    interval={rangeDays === 30 ? 4 : 0}
                    tick={{ fill: '#71717a', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    ticks={[0, 25, 50, 75, 100]}
                    tickFormatter={(value: number) => `${value}%`}
                    tick={{ fill: '#71717a', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    labelFormatter={(_, payload) => payload[0]?.payload.date ?? ''}
                    formatter={(value) => [value === null ? 'No habits tracked' : `${Number(value).toFixed(0)}%`, 'Completion']}
                    contentStyle={tooltipStyle}
                  />
                  <Line
                    type="monotone"
                    dataKey="habitCompletionPercent"
                    name="Completion"
                    stroke="var(--color-accent-blue)"
                    strokeWidth={2}
                    dot={{ fill: 'var(--color-accent-blue)', r: 3 }}
                    activeDot={{ r: 5 }}
                    connectNulls={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyChart
              message="No habits to track yet"
              detail="Completion appears from the day a habit is created or first checked in."
            />
          )}
        </ChartCard>

        <div className="xl:col-span-2">
          <ChartCard title="Income vs. expenses" detail={`Daily totals · last ${rangeDays} days`}>
            {hasFinanceData ? (
              <div
                role="img"
                aria-label={`Daily income and expenses, last ${rangeDays} days`}
                className="h-72 w-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 8, right: 12, bottom: 4, left: 12 }}>
                    <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                    <XAxis
                      dataKey="shortDate"
                      interval={rangeDays === 30 ? 4 : 0}
                      tick={{ fill: '#71717a', fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={(value: number) => formatPaise(value)}
                      tick={{ fill: '#71717a', fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      labelFormatter={(_, payload) => payload[0]?.payload.date ?? ''}
                      formatter={(value, name) => [formatPaise(Number(value)), name]}
                      contentStyle={tooltipStyle}
                      cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', color: '#a1a1aa' }} />
                    <Bar dataKey="incomePaise" name="Income" fill="var(--color-accent-blue)" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="expensesPaise" name="Expenses" fill="var(--color-accent)" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyChart
                message="No transactions in this range"
                detail="Add income or expenses in Finance to see daily totals."
              />
            )}
          </ChartCard>
        </div>
      </div>
    </div>
  )
}
