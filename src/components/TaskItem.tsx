import { CalendarDays, Check, Pencil, Trash2 } from 'lucide-react'
import type { Task } from '../types/task'

type TaskItemProps = {
  task: Task
  overdue: boolean
  onToggle: () => void
  onEdit: () => void
  onDelete: () => void
}

const priorityClasses = {
  Low: 'bg-white/[0.05] text-zinc-400',
  Medium: 'bg-accent-blue/10 text-accent-blue',
  High: 'bg-red-400/10 text-red-300',
}

function formatDueDate(value: string) {
  const [year, month, day] = value.split('-').map(Number)
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' })
    .format(new Date(year, month - 1, day))
}

export default function TaskItem({ task, overdue, onToggle, onEdit, onDelete }: TaskItemProps) {
  return (
    <li className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-card p-4 sm:items-center sm:px-5">
      <button
        type="button"
        aria-label={task.completed ? `Mark ${task.title} incomplete` : `Mark ${task.title} complete`}
        aria-pressed={task.completed}
        onClick={onToggle}
        className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:mt-0 ${
          task.completed ? 'border-accent bg-accent text-white' : 'border-zinc-600 text-transparent hover:border-accent'
        }`}
      >
        <Check aria-hidden="true" size={13} strokeWidth={2.5} />
      </button>

      <div className="min-w-0 flex-1">
        <p className={`break-words text-sm font-medium ${task.completed ? 'text-zinc-400 line-through' : 'text-zinc-200'}`}>
          {task.title}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className={`rounded-md px-2 py-1 text-[10px] font-medium ${priorityClasses[task.priority]}`}>
            {task.priority}
          </span>
          {task.dueDate && (
            <span className={`inline-flex items-center gap-1 text-[11px] ${overdue ? 'font-medium text-red-300' : 'text-zinc-400'}`}>
              <CalendarDays aria-hidden="true" size={12} />
              {overdue ? 'Overdue · ' : 'Due '}
              {formatDueDate(task.dueDate)}
            </span>
          )}
          {task.completed && <span className="text-[11px] text-zinc-400">Completed</span>}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          aria-label={`Edit ${task.title}`}
          onClick={onEdit}
          className="grid size-9 place-items-center rounded-lg text-zinc-400 transition hover:bg-white/[0.05] hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Pencil aria-hidden="true" size={15} />
        </button>
        <button
          type="button"
          aria-label={`Delete ${task.title}`}
          onClick={onDelete}
          className="grid size-9 place-items-center rounded-lg text-zinc-400 transition hover:bg-red-400/10 hover:text-red-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300"
        >
          <Trash2 aria-hidden="true" size={15} />
        </button>
      </div>
    </li>
  )
}
