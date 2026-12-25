import { useRef, useState } from 'react'
import { transactionTypes, type FinanceData, type FinanceTransaction, type TransactionDraft } from '../types/finance'
import { isValidDateString } from '../utils/localDate'
import { isValidMonthKey } from '../utils/finance'

const STORAGE_KEY = 'lifeos.finance'
const STORAGE_WARNING = 'Browser storage is unavailable. Finance changes will only be kept until you leave this page.'

type StoredFinance = {
  data: FinanceData
  warning: string | null
}

function isFinanceTransaction(value: unknown): value is FinanceTransaction {
  if (typeof value !== 'object' || value === null) return false
  if (!('id' in value) || typeof value.id !== 'string' || value.id.length === 0) return false
  if (!('type' in value) || !transactionTypes.some((type) => type === value.type)) return false
  if (!('amountPaise' in value) || typeof value.amountPaise !== 'number' ||
    !Number.isSafeInteger(value.amountPaise) || value.amountPaise <= 0) return false
  if (!('category' in value) || typeof value.category !== 'string' || value.category.trim().length === 0) return false
  if (!('date' in value) || typeof value.date !== 'string' || !isValidDateString(value.date)) return false
  if ('note' in value && value.note !== undefined && typeof value.note !== 'string') return false
  return true
}

function readStoredFinance(): StoredFinance {
  const emptyData: FinanceData = { transactions: [], budgets: {} }
  if (typeof window === 'undefined') return { data: emptyData, warning: null }

  let stored: string | null
  try {
    stored = window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return { data: emptyData, warning: STORAGE_WARNING }
  }

  if (stored === null) return { data: emptyData, warning: null }

  let parsed: unknown
  try {
    parsed = JSON.parse(stored)
  } catch {
    return {
      data: emptyData,
      warning: 'Saved finance data could not be read. Your next change will replace it.',
    }
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return {
      data: emptyData,
      warning: 'Saved finance data was not in the expected format. Your next change will replace it.',
    }
  }

  let hasInvalidEntries = !('transactions' in parsed) || !('budgets' in parsed)
  const rawTransactions = 'transactions' in parsed ? parsed.transactions : []
  const transactions = Array.isArray(rawTransactions)
    ? rawTransactions.filter(isFinanceTransaction)
    : []
  if (!Array.isArray(rawTransactions) || transactions.length !== rawTransactions.length) {
    hasInvalidEntries = true
  }

  const budgets: Record<string, number> = {}
  const rawBudgets = 'budgets' in parsed ? parsed.budgets : {}
  if (typeof rawBudgets === 'object' && rawBudgets !== null && !Array.isArray(rawBudgets)) {
    for (const [month, amount] of Object.entries(rawBudgets)) {
      if (isValidMonthKey(month) && typeof amount === 'number' &&
        Number.isSafeInteger(amount) && amount > 0) {
        budgets[month] = amount
      } else {
        hasInvalidEntries = true
      }
    }
  } else {
    hasInvalidEntries = true
  }

  return {
    data: { transactions, budgets },
    warning: hasInvalidEntries
      ? 'Some saved finance data was invalid and has been skipped. Your next change will replace it.'
      : null,
  }
}

function createTransactionId() {
  return globalThis.crypto.randomUUID()
}

export default function useFinance() {
  const [storedFinance] = useState(readStoredFinance)
  const [data, setData] = useState(storedFinance.data)
  const [storageWarning, setStorageWarning] = useState(storedFinance.warning)
  const dataRef = useRef(data)

  const commitData = (nextData: FinanceData) => {
    dataRef.current = nextData
    setData(nextData)
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextData))
      setStorageWarning(null)
    } catch {
      setStorageWarning(STORAGE_WARNING)
    }
  }

  const addTransaction = (draft: TransactionDraft) => {
    commitData({
      ...dataRef.current,
      transactions: [...dataRef.current.transactions, { ...draft, id: createTransactionId() }],
    })
  }

  const updateTransaction = (id: string, draft: TransactionDraft) => {
    commitData({
      ...dataRef.current,
      transactions: dataRef.current.transactions.map((transaction) =>
        transaction.id === id ? { ...transaction, ...draft } : transaction,
      ),
    })
  }

  const deleteTransaction = (id: string) => {
    commitData({
      ...dataRef.current,
      transactions: dataRef.current.transactions.filter((transaction) => transaction.id !== id),
    })
  }

  const setBudget = (month: string, amountPaise?: number) => {
    const budgets = { ...dataRef.current.budgets }
    if (amountPaise === undefined) {
      delete budgets[month]
    } else {
      budgets[month] = amountPaise
    }
    commitData({ ...dataRef.current, budgets })
  }

  return {
    transactions: data.transactions,
    budgets: data.budgets,
    storageWarning,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    setBudget,
  }
}
