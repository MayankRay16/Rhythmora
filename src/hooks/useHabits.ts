import { useRef, useState } from 'react'
import type { Habit } from '../types/habit'
import { getLocalDateString } from '../utils/localDate'
import { isHabit } from '../utils/dataValidation'
import { RHYTHMORA_STORAGE_KEYS } from '../utils/storageKeys'

const STORAGE_WARNING = 'Browser storage is unavailable. Habits will only be kept until you leave this page.'

type StoredHabits = {
  habits: Habit[]
  warning: string | null
}

function readStoredHabits(): StoredHabits {
  if (typeof window === 'undefined') return { habits: [], warning: null }

  let stored: string | null
  try {
    stored = window.localStorage.getItem(RHYTHMORA_STORAGE_KEYS.habits)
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
      window.localStorage.setItem(RHYTHMORA_STORAGE_KEYS.habits, JSON.stringify(nextHabits))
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
