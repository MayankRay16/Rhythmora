import { useRef, useState } from 'react'
import type { Task, TaskDraft } from '../types/task'
import { getLocalDateString } from '../utils/localDate'
import { isTask } from '../utils/dataValidation'
import { RHYTHMORA_STORAGE_KEYS } from '../utils/storageKeys'

const STORAGE_WARNING = 'Browser storage is unavailable. Tasks will only be kept until you leave this page.'

type StoredTasks = {
  tasks: Task[]
  warning: string | null
}

function readStoredTasks(): StoredTasks {
  if (typeof window === 'undefined') return { tasks: [], warning: null }

  let stored: string | null
  try {
    stored = window.localStorage.getItem(RHYTHMORA_STORAGE_KEYS.tasks)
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
      window.localStorage.setItem(RHYTHMORA_STORAGE_KEYS.tasks, JSON.stringify(nextTasks))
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
