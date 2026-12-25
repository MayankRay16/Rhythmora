import { getLocalDateString } from './localDate'
import type { Habit } from '../types/habit'

function shiftDate(dateString: string, days: number) {
  const [year, month, day] = dateString.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  date.setDate(date.getDate() + days)
  return getLocalDateString(date)
}

export function getLastNDates(numberOfDays: number, today = getLocalDateString()) {
  return Array.from({ length: numberOfDays }, (_, index) => shiftDate(today, index - numberOfDays + 1))
}

export function getLastSevenDates(today = getLocalDateString()) {
  return getLastNDates(7, today)
}

export function getHabitStartDate(habit: Habit) {
  if (habit.createdAt) return habit.createdAt
  return [...habit.completedDates].sort()[0]
}

export function getDailyHabitCompletion(habits: readonly Habit[], dates: readonly string[]) {
  return dates.map((date) => {
    const activeHabits = habits.filter((habit) => {
      const startDate = getHabitStartDate(habit)
      return startDate !== undefined && startDate <= date
    })
    const completed = activeHabits.filter((habit) => habit.completedDates.includes(date)).length

    return {
      date,
      completedHabits: completed,
      trackedHabits: activeHabits.length,
      completionPercent: activeHabits.length === 0 ? null : (completed / activeHabits.length) * 100,
    }
  })
}

export function getAverageHabitCompletion(
  days: readonly { completionPercent: number | null }[],
) {
  const trackedDays = days
    .map((day) => day.completionPercent)
    .filter((value): value is number => value !== null)
  return trackedDays.length === 0
    ? null
    : trackedDays.reduce((sum, value) => sum + value, 0) / trackedDays.length
}

export function getCurrentStreak(completedDates: readonly string[], today = getLocalDateString()) {
  const completed = new Set(completedDates.filter((date) => date <= today))
  let date = completed.has(today) ? today : shiftDate(today, -1)
  let streak = 0

  while (completed.has(date)) {
    streak += 1
    date = shiftDate(date, -1)
  }

  return streak
}

export function getBestStreak(completedDates: readonly string[], today = getLocalDateString()) {
  const dates = [...new Set(completedDates.filter((date) => date <= today))].sort()
  let bestStreak = 0
  let currentStreak = 0
  let previousDate: string | undefined

  for (const date of dates) {
    currentStreak = previousDate !== undefined && shiftDate(previousDate, 1) === date
      ? currentStreak + 1
      : 1
    bestStreak = Math.max(bestStreak, currentStreak)
    previousDate = date
  }

  return bestStreak
}
