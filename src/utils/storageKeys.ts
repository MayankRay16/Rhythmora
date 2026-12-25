export const LIFEOS_STORAGE_KEYS = {
  tasks: 'lifeos.tasks',
  finance: 'lifeos.finance',
  habits: 'lifeos.habits',
  settings: 'lifeos.settings',
} as const

export const LIFEOS_STORAGE_KEY_LIST = [
  LIFEOS_STORAGE_KEYS.tasks,
  LIFEOS_STORAGE_KEYS.finance,
  LIFEOS_STORAGE_KEYS.habits,
  LIFEOS_STORAGE_KEYS.settings,
] as const
