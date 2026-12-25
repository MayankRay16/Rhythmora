import type { FinanceData } from '../types/finance'
import type { Habit } from '../types/habit'
import type { Task } from '../types/task'
import type { LifeOSSettings } from '../types/settings'
import {
  isFinanceData,
  isHabit,
  isLifeOSSettings,
  isRecord,
  isTask,
} from './dataValidation'
import { LIFEOS_STORAGE_KEY_LIST, LIFEOS_STORAGE_KEYS } from './storageKeys'

export type LifeOSStorageData = {
  [LIFEOS_STORAGE_KEYS.tasks]: Task[]
  [LIFEOS_STORAGE_KEYS.finance]: FinanceData
  [LIFEOS_STORAGE_KEYS.habits]: Habit[]
  [LIFEOS_STORAGE_KEYS.settings]: LifeOSSettings
}

export type LifeOSBackup = {
  app: 'Rhythmora' | 'LifeOS'
  version: 1
  exportedAt: string
  data: LifeOSStorageData
}

type StorageChange = {
  key: (typeof LIFEOS_STORAGE_KEY_LIST)[number]
  value: string | null
}

export function createLifeOSBackup(data: LifeOSStorageData, exportedAt = new Date()): LifeOSBackup {
  return {
    app: 'Rhythmora',
    version: 1,
    exportedAt: exportedAt.toISOString(),
    data,
  }
}

export function isLifeOSBackup(value: unknown): value is LifeOSBackup {
  if (!isRecord(value) || Object.keys(value).length !== 4) return false
  if (value.app !== 'Rhythmora' && value.app !== 'LifeOS') return false
  if (typeof value.exportedAt !== 'string' || !Number.isFinite(Date.parse(value.exportedAt))) return false
  if (!isRecord(value.data) || Object.keys(value.data).length !== LIFEOS_STORAGE_KEY_LIST.length) return false
  if (!LIFEOS_STORAGE_KEY_LIST.every((key) => Object.prototype.hasOwnProperty.call(value.data, key))) {
    return false
  }

  const tasks = value.data[LIFEOS_STORAGE_KEYS.tasks]
  const finance = value.data[LIFEOS_STORAGE_KEYS.finance]
  const habits = value.data[LIFEOS_STORAGE_KEYS.habits]
  const settings = value.data[LIFEOS_STORAGE_KEYS.settings]
  return Array.isArray(tasks) && tasks.every(isTask) &&
    isFinanceData(finance) &&
    Array.isArray(habits) && habits.every(isHabit) &&
    isLifeOSSettings(settings)
}

function applyStorageChanges(changes: StorageChange[], storage: Storage) {
  const previous = changes.map(({ key }) => ({ key, value: storage.getItem(key) }))

  try {
    for (const { key, value } of changes) {
      if (value === null) storage.removeItem(key)
      else storage.setItem(key, value)
    }
  } catch (error) {
    const rollbackErrors: unknown[] = []
    for (const { key, value } of previous.reverse()) {
      try {
        if (value === null) storage.removeItem(key)
        else storage.setItem(key, value)
      } catch (rollbackError) {
        rollbackErrors.push(rollbackError)
      }
    }
    if (rollbackErrors.length > 0) {
      throw new Error(
        `The operation failed and some previous data could not be restored: ${rollbackErrors
          .map((rollbackError) => rollbackError instanceof Error ? rollbackError.message : 'unknown error')
          .join('; ')}`,
        { cause: error },
      )
    }
    throw error
  }
}

function serializeStorageData(data: LifeOSStorageData): StorageChange[] {
  return LIFEOS_STORAGE_KEY_LIST.map((key) => ({
    key,
    value: JSON.stringify(data[key]),
  }))
}

export function replaceLifeOSData(data: LifeOSStorageData, storage: Storage = window.localStorage) {
  applyStorageChanges(serializeStorageData(data), storage)
}

export function clearLifeOSData(storage: Storage = window.localStorage) {
  applyStorageChanges(LIFEOS_STORAGE_KEY_LIST.map((key) => ({ key, value: null })), storage)
}
