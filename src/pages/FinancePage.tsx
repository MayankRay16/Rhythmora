import { ArrowDownLeft, ArrowUpRight, IndianRupee, Wallet } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import BudgetForm from '../components/BudgetForm'
import TransactionForm from '../components/TransactionForm'
import TransactionItem from '../components/TransactionItem'
import useFinance from '../hooks/useFinance'
import type { FinanceTransaction, TransactionDraft } from '../types/finance'
import { formatPaise } from '../utils/finance'
import { getLocalDateString } from '../utils/localDate'

const ExpenseChart = lazy(() => import('../components/ExpenseChart'))

function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  tone,
}: {
  label: string
  value: string
  detail: string
  icon: typeof Wallet
  tone: 'accent' | 'blue' | 'neutral'
}) {
  const toneClass = tone === 'accent'
    ? 'bg-accent/10 text-accent'
    : tone === 'blue'
      ? 'bg-accent-blue/10 text-accent-blue'
      : 'bg-white/[0.05] text-zinc-300'

  return (
    <article className="rounded-2xl border border-white/[0.06] bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[12px] font-medium text-zinc-400">{label}</p>
          <p className="mt-3 text-[26px] font-semibold leading-none tracking-tight text-zinc-100">{value}</p>
        </div>
        <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${toneClass}`}>
          <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
        </span>
      </div>
      <p className="mt-3 text-[11px] text-zinc-500">{detail}</p>
    </article>
  )
}

export default function FinancePage() {
  const initialDate = getLocalDateString()
  const [selectedMonth, setSelectedMonth] = useState(initialDate.slice(0, 7))
  const [editingTransaction, setEditingTransaction] = useState<FinanceTransaction | undefined>()
  const {
    transactions,
    budgets,
    storageWarning,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    setBudget,
  } = useFinance()
  const monthTransactions = transactions.filter((transaction) => transaction.date.slice(0, 7) === selectedMonth)
  const incomePaise = monthTransactions
    .filter((transaction) => transaction.type === 'Income')
    .reduce((sum, transaction) => sum + transaction.amountPaise, 0)
  const expensesPaise = monthTransactions
    .filter((transaction) => transaction.type === 'Expense')
    .reduce((sum, transaction) => sum + transaction.amountPaise, 0)
  const balancePaise = incomePaise - expensesPaise
  const budgetPaise = budgets[selectedMonth]
  const budgetUsedPercent = budgetPaise ? (expensesPaise / budgetPaise) * 100 : 0
  const [selectedYear, selectedMonthNumber] = selectedMonth.split('-').map(Number)
  const selectedMonthLabel = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' })
    .format(new Date(selectedYear, selectedMonthNumber - 1, 1))
  const categoryTotals = new Map<string, number>()
  for (const transaction of monthTransactions) {
    if (transaction.type === 'Expense') {
      categoryTotals.set(
        transaction.category,
        (categoryTotals.get(transaction.category) ?? 0) + transaction.amountPaise,
      )
    }
  }
  const categoryExpenses = [...categoryTotals.entries()]
    .map(([category, amountPaise]) => ({ category, amountPaise }))
    .sort((left, right) => right.amountPaise - left.amountPaise)
  const sortedTransactions = [...monthTransactions].sort((left, right) =>
    right.date.localeCompare(left.date) || right.id.localeCompare(left.id),
  )

  const handleSave = (draft: TransactionDraft) => {
    if (editingTransaction) {
      updateTransaction(editingTransaction.id, draft)
      setEditingTransaction(undefined)
    } else {
      addTransaction(draft)
    }
  }

  const handleDelete = (transaction: FinanceTransaction) => {
    if (window.confirm(`Delete the ${transaction.category} transaction? This action cannot be undone.`)) {
      deleteTransaction(transaction.id)
      if (editingTransaction?.id === transaction.id) setEditingTransaction(undefined)
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-medium text-accent">
            <IndianRupee aria-hidden="true" size={14} />
            Spend with intention
          </p>
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-100 sm:text-[28px]">Finance</h2>
          <p className="mt-2 text-sm text-zinc-500">A clear picture of what comes in and what goes out.</p>
        </div>
        <div>
          <label htmlFor="finance-month" className="mb-1.5 block text-xs font-medium text-zinc-400">Selected month</label>
          <input
            id="finance-month"
            type="month"
            value={selectedMonth}
            onChange={(event) => setSelectedMonth(event.target.value)}
            className="min-h-10 rounded-lg border border-white/[0.08] bg-card px-3 text-sm text-zinc-200 outline-none focus:border-accent/60 focus:ring-2 focus:ring-accent/20"
          />
        </div>
      </section>

      {storageWarning && (
        <p role="alert" className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-4 py-3 text-sm text-amber-200">
          {storageWarning}
        </p>
      )}

      <TransactionForm
        key={editingTransaction?.id ?? 'new'}
        transaction={editingTransaction}
        onSave={handleSave}
        onCancel={() => setEditingTransaction(undefined)}
      />

      <section aria-label="Monthly totals" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          label="Income"
          value={formatPaise(incomePaise)}
          detail={`Total income in ${selectedMonthLabel}`}
          icon={ArrowDownLeft}
          tone="blue"
        />
        <MetricCard
          label="Expenses"
          value={formatPaise(expensesPaise)}
          detail={`Total expenses in ${selectedMonthLabel}`}
          icon={ArrowUpRight}
          tone="accent"
        />
        <MetricCard
          label="Balance"
          value={formatPaise(balancePaise)}
          detail="Income minus expenses"
          icon={Wallet}
          tone="neutral"
        />
      </section>

      <section className="rounded-2xl border border-white/[0.06] bg-card p-5 sm:p-6">
        <div className="mb-4 flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-sm font-semibold text-zinc-100">Monthly expense budget</h3>
            <p className="mt-1 text-xs text-zinc-500">{selectedMonthLabel}</p>
          </div>
          {budgetPaise !== undefined && (
            <p className={`text-xs font-medium ${expensesPaise > budgetPaise ? 'text-red-300' : 'text-zinc-400'}`}>
              {formatPaise(expensesPaise)} of {formatPaise(budgetPaise)} used
            </p>
          )}
        </div>
        {budgetPaise !== undefined && (
          <>
            <div
              role="progressbar"
              aria-label="Monthly expense budget used"
              aria-valuemin={0}
              aria-valuemax={budgetPaise}
              aria-valuenow={Math.min(expensesPaise, budgetPaise)}
              className="mb-4 h-2 overflow-hidden rounded-full bg-white/[0.06]"
            >
              <div
                className={`h-full rounded-full transition-all ${expensesPaise > budgetPaise ? 'bg-red-400' : 'bg-accent'}`}
                style={{ width: `${Math.min(budgetUsedPercent, 100)}%` }}
              />
            </div>
            {expensesPaise > budgetPaise && (
              <p role="alert" className="mb-4 rounded-lg border border-red-400/20 bg-red-400/[0.06] px-3 py-2 text-xs font-medium text-red-200">
                Over budget by {formatPaise(expensesPaise - budgetPaise)}.
              </p>
            )}
          </>
        )}
        {budgetPaise === undefined && (
          <p className="mb-4 text-sm text-zinc-500">Set a budget to keep this month’s spending on track.</p>
        )}
        <BudgetForm
          key={`${selectedMonth}-${budgetPaise ?? 'unset'}`}
          budgetPaise={budgetPaise}
          onSave={(amount) => setBudget(selectedMonth, amount)}
        />
      </section>

      <div className="grid gap-4 xl:grid-cols-[1fr_1.1fr]">
        <section className="rounded-2xl border border-white/[0.06] bg-card p-5 sm:p-6">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-zinc-100">Expenses by category</h3>
            <p className="mt-1 text-xs text-zinc-500">{selectedMonthLabel}</p>
          </div>
          {categoryExpenses.length > 0 ? (
            <Suspense fallback={<div className="grid h-64 place-items-center text-xs text-zinc-500">Loading chart…</div>}>
              <ExpenseChart data={categoryExpenses} />
            </Suspense>
          ) : (
            <div className="grid h-64 place-items-center rounded-xl border border-dashed border-white/[0.07] text-center">
              <div>
                <p className="text-sm font-medium text-zinc-300">No expenses to chart yet</p>
                <p className="mt-1 text-xs text-zinc-500">Add an expense for this month to see category totals.</p>
              </div>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-white/[0.06] bg-card p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">Transactions</h3>
              <p className="mt-1 text-xs text-zinc-500">{sortedTransactions.length} this month</p>
            </div>
            <span className="rounded-full border border-white/[0.07] bg-white/[0.025] px-3 py-1 text-[10px] text-zinc-400">
              {selectedMonthLabel}
            </span>
          </div>
          {sortedTransactions.length > 0 ? (
            <ul aria-label="Transactions for selected month" className="space-y-2.5">
              {sortedTransactions.map((transaction) => (
                <TransactionItem
                  key={transaction.id}
                  transaction={transaction}
                  onEdit={() => setEditingTransaction(transaction)}
                  onDelete={() => handleDelete(transaction)}
                />
              ))}
            </ul>
          ) : (
            <div className="grid min-h-40 place-items-center rounded-xl border border-dashed border-white/[0.07] px-4 text-center">
              <div>
                <p className="text-sm font-medium text-zinc-300">No transactions this month</p>
                <p className="mt-1 text-xs text-zinc-500">Your income and spending entries will appear here.</p>
              </div>
            </div>
          )}
        </section>
      </div>

    </div>
  )
}
