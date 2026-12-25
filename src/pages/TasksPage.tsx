import { CheckSquare, ListTodo } from 'lucide-react'
import { useMemo, useState } from 'react'
import TaskFilters, { type TaskFilter } from '../components/TaskFilters'
import TaskForm from '../components/TaskForm'
import TaskItem from '../components/TaskItem'
import useTasks from '../hooks/useTasks'
import type { Task, TaskDraft } from '../types/task'
import { getLocalDateString } from '../utils/localDate'

export default function TasksPage() {
  const { tasks, storageWarning, addTask, updateTask, toggleTask, deleteTask } = useTasks()
  const [filter, setFilter] = useState<TaskFilter>('All')
  const [editingTask, setEditingTask] = useState<Task | undefined>()
  const today = getLocalDateString()

  const visibleTasks = useMemo(() => {
    const filtered = tasks.filter((task) => {
      if (filter === 'Active') return !task.completed
      if (filter === 'Completed') return task.completed
      return true
    })

    return filtered.sort((left, right) => {
      if (left.completed !== right.completed) return Number(left.completed) - Number(right.completed)
      if (left.dueDate && right.dueDate) return left.dueDate.localeCompare(right.dueDate)
      if (left.dueDate) return -1
      if (right.dueDate) return 1
      return left.title.localeCompare(right.title)
    })
  }, [filter, tasks])

  const counts = {
    All: tasks.length,
    Active: tasks.filter((task) => !task.completed).length,
    Completed: tasks.filter((task) => task.completed).length,
  }

  const handleSave = (draft: TaskDraft) => {
    if (editingTask) {
      updateTask(editingTask.id, draft)
      setEditingTask(undefined)
    } else {
      addTask(draft)
    }
  }

  const handleDelete = (task: Task) => {
    if (window.confirm(`Delete "${task.title}"? This action cannot be undone.`)) {
      deleteTask(task.id)
      if (editingTask?.id === task.id) setEditingTask(undefined)
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-medium text-accent">
            <CheckSquare aria-hidden="true" size={14} />
            Make room for what matters
          </p>
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-100 sm:text-[28px]">Tasks</h2>
          <p className="mt-2 text-sm text-zinc-500">
            {counts.Active} active {counts.Active === 1 ? 'task' : 'tasks'} · {counts.Completed} completed
          </p>
        </div>
        <TaskFilters value={filter} counts={counts} onChange={setFilter} />
      </section>

      {storageWarning && (
        <p role="alert" className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-4 py-3 text-sm text-amber-200">
          {storageWarning}
        </p>
      )}

      <TaskForm
        key={editingTask?.id ?? 'new'}
        task={editingTask}
        onSave={handleSave}
        onCancel={() => setEditingTask(undefined)}
      />

      {visibleTasks.length > 0 ? (
        <ul aria-label={`${filter} tasks`} className="space-y-2.5">
          {visibleTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              overdue={!task.completed && task.dueDate !== undefined && task.dueDate < today}
              onToggle={() => toggleTask(task.id)}
              onEdit={() => setEditingTask(task)}
              onDelete={() => handleDelete(task)}
            />
          ))}
        </ul>
      ) : (
        <section className="grid min-h-64 place-items-center rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.015] px-5 py-10 text-center">
          <div className="max-w-sm">
            <span className="mx-auto grid size-12 place-items-center rounded-xl bg-accent/10 text-accent">
              <ListTodo aria-hidden="true" size={21} />
            </span>
            <h3 className="mt-4 text-sm font-semibold text-zinc-200">
              {tasks.length === 0 ? 'Nothing on your list yet' : `No ${filter.toLowerCase()} tasks`}
            </h3>
            <p className="mt-1.5 text-sm text-zinc-500">
              {tasks.length === 0
                ? 'Add a task above to turn your next step into a plan.'
                : 'Try a different filter, or add a new task above.'}
            </p>
            {filter !== 'All' && tasks.length > 0 && (
              <button
                type="button"
                onClick={() => setFilter('All')}
                className="mt-4 rounded-lg px-3 py-2 text-xs font-medium text-accent transition hover:bg-accent/10 focus-visible:outline-2 focus-visible:outline-accent"
              >
                Show all tasks
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  )
}
