import { useRef, useState, type FormEvent } from 'react'
import type { Task, TaskDraft, TaskPriority } from '../types/task'
import { taskPriorities } from '../types/task'

type TaskFormProps = {
  task?: Task
  onSave: (draft: TaskDraft) => void
  onCancel?: () => void
}

export default function TaskForm({ task, onSave, onCancel }: TaskFormProps) {
  const [title, setTitle] = useState(task?.title ?? '')
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? 'Medium')
  const [dueDate, setDueDate] = useState(task?.dueDate ?? '')
  const [titleError, setTitleError] = useState('')
  const titleRef = useRef<HTMLInputElement>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setTitleError('Enter a task title.')
      titleRef.current?.focus()
      return
    }

    onSave({
      title: trimmedTitle,
      priority,
      dueDate: dueDate || undefined,
    })
    if (!task) {
      setTitle('')
      setPriority('Medium')
      setDueDate('')
    }
  }

  const fieldClassName = 'mt-1.5 min-h-11 w-full rounded-lg border border-white/[0.08] bg-background px-3 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-400 focus:border-accent/60 focus:ring-2 focus:ring-accent/20'

  return (
    <form noValidate onSubmit={handleSubmit} className="rounded-2xl border border-white/[0.06] bg-card p-4 sm:p-5">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_150px_170px_auto] sm:items-end">
        <div>
          <label htmlFor="task-title" className="text-xs font-medium text-zinc-300">Task title</label>
          <input
            ref={titleRef}
            id="task-title"
            autoComplete="off"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value)
              if (titleError) setTitleError('')
            }}
            placeholder="What needs to get done?"
            required
            aria-invalid={Boolean(titleError)}
            aria-describedby={titleError ? 'task-title-error' : undefined}
            className={`${fieldClassName} ${titleError ? 'border-red-400/70' : ''}`}
          />
          {titleError && <p id="task-title-error" role="alert" className="mt-1 text-xs text-red-300">{titleError}</p>}
        </div>
        <div>
          <label htmlFor="task-priority" className="text-xs font-medium text-zinc-300">Priority</label>
          <select
            id="task-priority"
            value={priority}
            onChange={(event) => setPriority(event.target.value as TaskPriority)}
            className={fieldClassName}
          >
            {taskPriorities.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="task-due-date" className="text-xs font-medium text-zinc-300">Due date <span className="text-zinc-400">(optional)</span></label>
          <input
            id="task-due-date"
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
            className={fieldClassName}
          />
        </div>
        <div className="flex gap-2 sm:pb-0.5">
          <button
            type="submit"
            className="min-h-11 flex-1 rounded-lg bg-accent px-4 text-sm font-medium text-white transition hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:flex-none"
          >
            {task ? 'Save changes' : 'Add task'}
          </button>
          {task && (
            <button
              type="button"
              onClick={onCancel}
              className="min-h-11 rounded-lg border border-white/[0.08] px-3 text-sm text-zinc-300 transition hover:bg-white/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </form>
  )
}
