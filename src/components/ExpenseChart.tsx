import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatPaise } from '../utils/finance'

export type CategoryExpense = {
  category: string
  amountPaise: number
}

type ExpenseChartProps = {
  data: CategoryExpense[]
}

export default function ExpenseChart({ data }: ExpenseChartProps) {
  return (
    <div
      role="img"
      aria-label={`Expenses by category: ${data.map(({ category, amountPaise }) => `${category} ${formatPaise(amountPaise)}`).join(', ')}`}
      className="h-64 w-full"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, bottom: 4, left: 4 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.06)" horizontal={false} />
          <XAxis
            type="number"
            tickFormatter={(value: number) => formatPaise(value)}
            tick={{ fill: '#a1a1aa', fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="category"
            width={96}
            tick={{ fill: '#a1a1aa', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            formatter={(value) => [formatPaise(Number(value)), 'Expenses']}
            contentStyle={{
              backgroundColor: 'var(--color-card)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '10px',
              color: '#f4f4f5',
              fontSize: '12px',
            }}
            cursor={{ fill: 'rgba(255,255,255,0.04)' }}
          />
          <Bar dataKey="amountPaise" fill="var(--color-accent)" radius={[0, 5, 5, 0]} barSize={20} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
