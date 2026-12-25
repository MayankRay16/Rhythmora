import { useRef, useState } from 'react'
import { taskPriorities, type Task, type TaskDraft } from '../types/task'
import { getLocalDateString, isValidDateString } from '../utils/localDate'

const STORAGE_KEY = 'lifeos.tasks'
const STORAGE_WARNING = 'Browser storage is unavailable. Tasks will only be kept until you leave this page.'

type StoredTasks = {
  tasks: Task[]
  warning: string | null
}

function isTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) return false
  if (!('id' in value) || typeof value.id !== 'string' || value.id.length === 0) return false
  if (!('title' in value) || typeof value.title !== 'string' || value.title.trim().length === 0) return false
  if (!('priority' in value) || !taskPriorities.some((priority) => priority === value.priority)) return false
  if (!('completed' in value) || typeof value.completed !== 'boolean') return false
  if ('dueDate' in value && value.dueDate !== undefined &&
    (typeof value.dueDate !== 'string' || !isValidDateString(value.dueDate))) return false
  if ('completedAt' in value && value.completedAt !== undefined &&
    (typeof value.completedAt !== 'string' || !isValidDateString(value.completedAt))) return false

  return true
}

function readStoredTasks(): StoredTasks {
  if (typeof window === 'undefined') return { tasks: [], warning: null }

  let stored: string | null
  try {
    stored = window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return { tasks: [], warning: STORAGE_WARNING }
  }

  if (stored === null) return { tasks: [], warning: null }

  let parsed: unknown
  try {
    parsed = JSON.parse(stored)
  } catch {
    return {
      tasks: [],
      warning: 'Saved task data could not be read. Your next change will replace it.',
    }
  }

  if (!Array.isArray(parsed)) {
    return {
      tasks: [],
      warning: 'Saved task data was not in the expected format. Your next change will replace it.',
    }
  }

  const tasks = parsed.filter(isTask)
  return {
    tasks,
    warning: tasks.length === parsed.length
      ? null
      : 'Some saved tasks were invalid and have been skipped. Your next change will replace them.',
  }
}

function createTaskId() {
  return globalThis.crypto.randomUUID()
}

export default function useTasks() {
  const [storedTasks] = useState(readStoredTasks)
  const [tasks, setTasks] = useState(storedTasks.tasks)
  const [storageWarning, setStorageWarning] = useState(storedTasks.warning)
  const tasksRef = useRef(tasks)

  const commitTasks = (nextTasks: Task[]) => {
    tasksRef.current = nextTasks
    setTasks(nextTasks)

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextTasks))
      setStorageWarning(null)
    } catch {
      setStorageWarning(STORAGE_WARNING)
    }
  }

  const addTask = (draft: TaskDraft) => {
    commitTasks([...tasksRef.current, { ...draft, id: createTaskId(), completed: false }])
  }

  const updateTask = (id: string, draft: TaskDraft) => {
    commitTasks(tasksRef.current.map((task) => task.id === id ? { ...task, ...draft } : task))
  }

  const toggleTask = (id: string) => {
    commitTasks(tasksRef.current.map((task) => {
      if (task.id !== id) return task
      return task.completed
        ? { ...task, completed: false, completedAt: undefined }
        : { ...task, completed: true, completedAt: getLocalDateString() }
    }))
  }

  const deleteTask = (id: string) => {
    commitTasks(tasksRef.current.filter((task) => task.id !== id))
  }

  return { tasks, storageWarning, addTask, updateTask, toggleTask, deleteTask }
}
