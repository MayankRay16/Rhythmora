import { useRef, useState } from 'react'
import type { Habit } from '../types/habit'
import { getLocalDateString, isValidDateString } from '../utils/localDate'

const STORAGE_KEY = 'lifeos.habits'
const STORAGE_WARNING = 'Browser storage is unavailable. Habits will only be kept until you leave this page.'

type StoredHabits = {
  habits: Habit[]
  warning: string | null
}

function isHabit(value: unknown): value is Habit {
  if (typeof value !== 'object' || value === null) return false
  if (!('id' in value) || typeof value.id !== 'string' || value.id.length === 0) return false
  if (!('name' in value) || typeof value.name !== 'string' || value.name.trim().length === 0) return false
  if (!('completedDates' in value) || !Array.isArray(value.completedDates)) return false
  if (!value.completedDates.every(
    (date: unknown) => typeof date === 'string' && isValidDateString(date),
  )) return false
  if ('createdAt' in value && value.createdAt !== undefined &&
    (typeof value.createdAt !== 'string' || !isValidDateString(value.createdAt))) return false
  return true
}

function readStoredHabits(): StoredHabits {
  if (typeof window === 'undefined') return { habits: [], warning: null }

  let stored: string | null
  try {
    stored = window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return { habits: [], warning: STORAGE_WARNING }
  }

  if (stored === null) return { habits: [], warning: null }

  let parsed: unknown
  try {
    parsed = JSON.parse(stored)
  } catch {
    return {
      habits: [],
      warning: 'Saved habit data could not be read. Your next change will replace it.',
    }
  }

  if (!Array.isArray(parsed)) {
    return {
      habits: [],
      warning: 'Saved habit data was not in the expected format. Your next change will replace it.',
    }
  }

  const validHabits = parsed.filter(isHabit)
  return {
    habits: validHabits.map((habit) => ({
      ...habit,
      name: habit.name.trim(),
      completedDates: [...new Set(habit.completedDates)],
    })),
    warning: validHabits.length === parsed.length
      ? null
      : 'Some saved habits were invalid and have been skipped. Your next change will replace them.',
  }
}

function createHabitId() {
  return globalThis.crypto.randomUUID()
}

export default function useHabits() {
  const [storedHabits] = useState(readStoredHabits)
  const [habits, setHabits] = useState(storedHabits.habits)
  const [storageWarning, setStorageWarning] = useState(storedHabits.warning)
  const habitsRef = useRef(habits)

  const commitHabits = (nextHabits: Habit[]) => {
    habitsRef.current = nextHabits
    setHabits(nextHabits)
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextHabits))
      setStorageWarning(null)
    } catch {
      setStorageWarning(STORAGE_WARNING)
    }
  }

  const addHabit = (name: string) => {
    commitHabits([...habitsRef.current, {
      id: createHabitId(),
      name,
      completedDates: [],
      createdAt: getLocalDateString(),
    }])
  }

  const renameHabit = (id: string, name: string) => {
    commitHabits(habitsRef.current.map((habit) => habit.id === id ? { ...habit, name } : habit))
  }

  const deleteHabit = (id: string) => {
    commitHabits(habitsRef.current.filter((habit) => habit.id !== id))
  }

  const toggleHabitDate = (id: string, date: string) => {
    commitHabits(habitsRef.current.map((habit) => {
      if (habit.id !== id) return habit
      const completedDates = new Set(habit.completedDates)
      if (completedDates.has(date)) completedDates.delete(date)
      else completedDates.add(date)
      return { ...habit, completedDates: [...completedDates].sort() }
    }))
  }

  return { habits, storageWarning, addHabit, renameHabit, deleteHabit, toggleHabitDate }
}
