import { Pencil, Trash2 } from 'lucide-react'
import type { FinanceTransaction } from '../types/finance'
import { formatPaise } from '../utils/finance'

type TransactionItemProps = {
  transaction: FinanceTransaction
  onEdit: () => void
  onDelete: () => void
}

function formatDate(value: string) {
  const [year, month, day] = value.split('-').map(Number)
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' })
    .format(new Date(year, month - 1, day))
}

export default function TransactionItem({ transaction, onEdit, onDelete }: TransactionItemProps) {
  const isIncome = transaction.type === 'Income'

  return (
    <li className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-card p-4 sm:items-center sm:px-5">
      <span className={`grid size-9 shrink-0 place-items-center rounded-xl text-xs font-semibold ${
        isIncome ? 'bg-accent-blue/10 text-accent-blue' : 'bg-white/[0.05] text-zinc-400'
      }`}>
        {isIncome ? '+' : '−'}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-zinc-200">{transaction.category}</p>
        <p className="mt-1 text-[11px] text-zinc-400">
          {formatDate(transaction.date)} · {transaction.type}
          {transaction.note && <span> · {transaction.note}</span>}
        </p>
      </div>
      <p className={`shrink-0 text-sm font-semibold ${isIncome ? 'text-accent-blue' : 'text-zinc-200'}`}>
        {isIncome ? '+' : '−'}{formatPaise(transaction.amountPaise)}
      </p>
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          aria-label={`Edit ${transaction.category} transaction`}
          onClick={onEdit}
          className="grid size-9 place-items-center rounded-lg text-zinc-400 transition hover:bg-white/[0.05] hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Pencil aria-hidden="true" size={15} />
        </button>
        <button
          type="button"
          aria-label={`Delete ${transaction.category} transaction`}
          onClick={onDelete}
          className="grid size-9 place-items-center rounded-lg text-zinc-400 transition hover:bg-red-400/10 hover:text-red-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300"
        >
          <Trash2 aria-hidden="true" size={15} />
        </button>
      </div>
    </li>
  )
}
