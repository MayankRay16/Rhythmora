import type { LucideIcon } from 'lucide-react'
import {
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

export const greetingIcon = Sparkles
