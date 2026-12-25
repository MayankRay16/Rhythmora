import { transactionTypes, type FinanceData, type FinanceTransaction } from '../types/finance'
import type { Habit } from '../types/habit'
import { taskPriorities, type Task } from '../types/task'
import type { RhythmoraSettings } from '../types/settings'
import { isValidDateString } from './localDate'
import { isValidMonthKey } from './finance'

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function isTask(value: unknown): value is Task {
  if (!isRecord(value)) return false
  if (typeof value.id !== 'string' || value.id.length === 0) return false
  if (typeof value.title !== 'string' || value.title.trim().length === 0) return false
  if (!taskPriorities.some((priority) => priority === value.priority)) return false
  if (typeof value.completed !== 'boolean') return false
  if (value.dueDate !== undefined &&
    (typeof value.dueDate !== 'string' || !isValidDateString(value.dueDate))) return false
  if (value.completedAt !== undefined &&
    (typeof value.completedAt !== 'string' || !isValidDateString(value.completedAt))) return false
  return true
}

export function isHabit(value: unknown): value is Habit {
  if (!isRecord(value)) return false
  if (typeof value.id !== 'string' || value.id.length === 0) return false
  if (typeof value.name !== 'string' || value.name.trim().length === 0) return false
  if (!Array.isArray(value.completedDates) ||
    !value.completedDates.every((date: unknown) => typeof date === 'string' && isValidDateString(date))) {
    return false
  }
  if (value.createdAt !== undefined &&
    (typeof value.createdAt !== 'string' || !isValidDateString(value.createdAt))) return false
  return true
}

export function isFinanceTransaction(value: unknown): value is FinanceTransaction {
  if (!isRecord(value)) return false
  if (typeof value.id !== 'string' || value.id.length === 0) return false
  if (!transactionTypes.some((type) => type === value.type)) return false
  if (typeof value.amountPaise !== 'number' ||
    !Number.isSafeInteger(value.amountPaise) || value.amountPaise <= 0) return false
  if (typeof value.category !== 'string' || value.category.trim().length === 0) return false
  if (typeof value.date !== 'string' || !isValidDateString(value.date)) return false
  if (value.note !== undefined && typeof value.note !== 'string') return false
  return true
}

export function isFinanceBudget(month: string, amount: unknown): amount is number {
  return isValidMonthKey(month) && typeof amount === 'number' &&
    Number.isSafeInteger(amount) && amount > 0
}

export function isFinanceData(value: unknown): value is FinanceData {
  if (!isRecord(value) || Object.keys(value).length !== 2) return false
  if (!Array.isArray(value.transactions) || !isRecord(value.budgets)) return false
  if (!value.transactions.every(isFinanceTransaction)) return false
  return Object.entries(value.budgets).every(([month, amount]) => isFinanceBudget(month, amount))
}

export function isRhythmoraSettings(value: unknown): value is RhythmoraSettings {
  return isRecord(value) && Object.keys(value).length === 1 &&
    typeof value.displayName === 'string' && value.displayName.trim().length > 0
}
