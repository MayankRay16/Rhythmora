import type { LucideIcon } from 'lucide-react'
import {
  Activity,
  BarChart3,
  CheckSquare,
  CircleDollarSign,
  IndianRupee,
  LayoutDashboard,
  Settings,
  Sparkles,
  Target,
} from 'lucide-react'

export type Section = 'Overview' | 'Tasks' | 'Finance' | 'Habits' | 'Analytics' | 'Settings'

export const navigation: { label: Section; path: string; icon: LucideIcon }[] = [
  { label: 'Overview', path: '/', icon: LayoutDashboard },
  { label: 'Tasks', path: '/tasks', icon: CheckSquare },
  { label: 'Finance', path: '/finance', icon: CircleDollarSign },
  { label: 'Habits', path: '/habits', icon: Target },
  { label: 'Analytics', path: '/analytics', icon: BarChart3 },
  { label: 'Settings', path: '/settings', icon: Settings },
]

export const displayName = 'Mayank'
export const habitStreakDays = 8
export const savingsSaved = 24000
export const savingsGoal = 35000
export const savingsFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})
export const savingsProgressPercent = Math.round((savingsSaved / savingsGoal) * 100)

export const weeklyActivity = [
  { day: 'Mon', value: 54 },
  { day: 'Tue', value: 76 },
  { day: 'Wed', value: 62 },
  { day: 'Thu', value: 88 },
  { day: 'Fri', value: 70 },
  { day: 'Sat', value: 42 },
  { day: 'Sun', value: 60 },
]

export const productivityAverage = Math.round(
  weeklyActivity.reduce((sum, day) => sum + day.value, 0) / weeklyActivity.length,
)
export const productivityTrend = '+6.2%'

export const summaryCards = [
  {
    label: 'Tasks completed',
    value: '12',
    detail: 'of 16 tasks this week',
    change: '+3 from last week',
    icon: CheckSquare,
    tone: 'accent' as const,
  },
  {
    label: 'Habit streak',
    value: `${habitStreakDays} days`,
    detail: 'your best is 14 days',
    change: 'Keep your rhythm',
    icon: Target,
    tone: 'blue' as const,
  },
  {
    label: 'Monthly savings',
    value: savingsFormatter.format(savingsSaved),
    detail: `of ${savingsFormatter.format(savingsGoal)} goal`,
    change: `${savingsProgressPercent}% of your goal`,
    icon: IndianRupee,
    tone: 'accent' as const,
  },
  {
    label: 'Productivity',
    value: `${productivityAverage}%`,
    detail: 'your weekly average',
    change: `${productivityTrend} this week`,
    icon: Activity,
    tone: 'blue' as const,
  },
]

export const focusItems = [
  { title: 'Review project roadmap', time: '10:30 AM', tag: 'Deep work', complete: true },
  { title: 'Plan the week ahead', time: '1:00 PM', tag: 'Planning', complete: false },
  { title: 'Read for 20 minutes', time: '8:30 PM', tag: 'Personal', complete: false },
]

export const greetingIcon = Sparkles
