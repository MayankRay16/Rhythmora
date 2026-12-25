import { getLocalDateString } from './localDate'

function shiftDate(dateString: string, days: number) {
  const [year, month, day] = dateString.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  date.setDate(date.getDate() + days)
  return getLocalDateString(date)
}

export function getLastSevenDates(today = getLocalDateString()) {
  return Array.from({ length: 7 }, (_, index) => shiftDate(today, index - 6))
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
