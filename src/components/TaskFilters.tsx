export type TaskFilter = 'All' | 'Active' | 'Completed'

type TaskFiltersProps = {
  value: TaskFilter
  counts: Record<TaskFilter, number>
  onChange: (filter: TaskFilter) => void
}

const filters: TaskFilter[] = ['All', 'Active', 'Completed']

export default function TaskFilters({ value, counts, onChange }: TaskFiltersProps) {
  return (
    <div role="group" aria-label="Filter tasks" className="flex flex-wrap gap-1 rounded-xl border border-white/[0.06] bg-card p-1">
      {filters.map((filter) => (
        <button
          key={filter}
          type="button"
          aria-pressed={value === filter}
          onClick={() => onChange(filter)}
          className={`min-h-9 rounded-lg px-3 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent ${
            value === filter ? 'bg-white/[0.08] text-zinc-100' : 'text-zinc-500 hover:text-zinc-200'
          }`}
        >
          {filter} <span className="ml-1 text-[10px] opacity-70">{counts[filter]}</span>
        </button>
      ))}
    </div>
  )
}
