import type { FinanceData } from '../types/finance'
import type { Habit } from '../types/habit'
import type { Task } from '../types/task'
import { normalizeDisplayName, type RhythmoraSettings } from '../types/settings'
import {
  isFinanceData,
  isHabit,
  isRhythmoraSettings,
  isRecord,
  isTask,
} from './dataValidation'
import { RHYTHMORA_STORAGE_KEY_LIST, RHYTHMORA_STORAGE_KEYS } from './storageKeys'

const LEGACY_BACKUP_APP = 'LifeOS'

export type RhythmoraStorageData = {
  [RHYTHMORA_STORAGE_KEYS.tasks]: Task[]
  [RHYTHMORA_STORAGE_KEYS.finance]: FinanceData
  [RHYTHMORA_STORAGE_KEYS.habits]: Habit[]
  [RHYTHMORA_STORAGE_KEYS.settings]: RhythmoraSettings
}

export type RhythmoraBackup = {
  app: 'Rhythmora' | typeof LEGACY_BACKUP_APP
  version: 1
  exportedAt: string
  data: RhythmoraStorageData
}

type StorageChange = {
  key: (typeof RHYTHMORA_STORAGE_KEY_LIST)[number]
  value: string | null
}

export function createRhythmoraBackup(data: RhythmoraStorageData, exportedAt = new Date()): RhythmoraBackup {
  return {
    app: 'Rhythmora',
    version: 1,
    exportedAt: exportedAt.toISOString(),
    data,
  }
}

export function isRhythmoraBackup(value: unknown): value is RhythmoraBackup {
  if (!isRecord(value) || Object.keys(value).length !== 4) return false
  if (value.app !== 'Rhythmora' && value.app !== LEGACY_BACKUP_APP) return false
  if (typeof value.exportedAt !== 'string' || !Number.isFinite(Date.parse(value.exportedAt))) return false
  if (!isRecord(value.data) || Object.keys(value.data).length !== RHYTHMORA_STORAGE_KEY_LIST.length) return false
  if (!RHYTHMORA_STORAGE_KEY_LIST.every((key) => Object.prototype.hasOwnProperty.call(value.data, key))) {
    return false
  }

  const tasks = value.data[RHYTHMORA_STORAGE_KEYS.tasks]
  const finance = value.data[RHYTHMORA_STORAGE_KEYS.finance]
  const habits = value.data[RHYTHMORA_STORAGE_KEYS.habits]
  const settings = value.data[RHYTHMORA_STORAGE_KEYS.settings]
  return Array.isArray(tasks) && tasks.every(isTask) &&
    isFinanceData(finance) &&
    Array.isArray(habits) && habits.every(isHabit) &&
    isRhythmoraSettings(settings)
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

function serializeStorageData(data: RhythmoraStorageData): StorageChange[] {
  return RHYTHMORA_STORAGE_KEY_LIST.map((key) => ({
    key,
    value: JSON.stringify(data[key]),
  }))
}

export function replaceRhythmoraData(data: RhythmoraStorageData, storage: Storage = window.localStorage) {
  const normalizedData: RhythmoraStorageData = {
    ...data,
    [RHYTHMORA_STORAGE_KEYS.settings]: {
      displayName: normalizeDisplayName(data[RHYTHMORA_STORAGE_KEYS.settings].displayName),
    },
  }
  applyStorageChanges(serializeStorageData(normalizedData), storage)
}

export function clearRhythmoraData(storage: Storage = window.localStorage) {
  applyStorageChanges(RHYTHMORA_STORAGE_KEY_LIST.map((key) => ({ key, value: null })), storage)
}
