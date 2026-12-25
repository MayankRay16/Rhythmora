export const taskPriorities = ['Low', 'Medium', 'High'] as const

export type TaskPriority = (typeof taskPriorities)[number]

export type Task = {
  id: string
  title: string
  priority: TaskPriority
  dueDate?: string
  completed: boolean
  completedAt?: string
}

export type TaskDraft = Omit<Task, 'id' | 'completed' | 'completedAt'>
