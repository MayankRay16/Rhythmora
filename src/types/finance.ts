export const transactionTypes = ['Income', 'Expense'] as const

export type TransactionType = (typeof transactionTypes)[number]

export type FinanceTransaction = {
  id: string
  type: TransactionType
  amountPaise: number
  category: string
  date: string
  note?: string
}

export type TransactionDraft = Omit<FinanceTransaction, 'id'>

export type FinanceData = {
  transactions: FinanceTransaction[]
  budgets: Record<string, number>
}
