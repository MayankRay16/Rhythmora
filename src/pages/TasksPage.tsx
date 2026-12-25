import { CheckSquare, ListTodo } from 'lucide-react'
import { useMemo, useState } from 'react'
import EmptyState from '../components/EmptyState'
import FeedbackMessage from '../components/FeedbackMessage'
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
          <p className="mt-2 text-sm text-zinc-400">
            {counts.Active} active {counts.Active === 1 ? 'task' : 'tasks'} · {counts.Completed} completed
          </p>
        </div>
        <TaskFilters value={filter} counts={counts} onChange={setFilter} />
      </section>

      {storageWarning && <FeedbackMessage tone="warning">{storageWarning}</FeedbackMessage>}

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
        <EmptyState
          title={tasks.length === 0 ? 'Nothing on your list yet' : `No ${filter.toLowerCase()} tasks`}
          description={tasks.length === 0
            ? 'Add a task above to turn your next step into a plan.'
            : 'Try a different filter, or add a new task above.'}
          icon={ListTodo}
          className="min-h-64 rounded-2xl px-5 py-10"
          action={filter !== 'All' && tasks.length > 0 ? (
            <button
              type="button"
              onClick={() => setFilter('All')}
              className="rounded-lg px-3 py-2 text-xs font-medium text-accent transition hover:bg-accent/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Show all tasks
            </button>
          ) : undefined}
        />
      )}
    </div>
  )
}
