import type { LucideIcon } from 'lucide-react'
import {
  Activity,
  BarChart3,
  CheckSquare,
  CircleDollarSign,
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
    label: 'Habit streak',
    value: `${habitStreakDays} days`,
    detail: 'your best is 14 days',
    change: 'Keep your rhythm',
    icon: Target,
    tone: 'blue' as const,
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

export const greetingIcon = Sparkles
