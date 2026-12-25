export const RHYTHMORA_STORAGE_KEYS = {
  tasks: 'lifeos.tasks',
  finance: 'lifeos.finance',
  habits: 'lifeos.habits',
  settings: 'lifeos.settings',
} as const

export const RHYTHMORA_STORAGE_KEY_LIST = [
  RHYTHMORA_STORAGE_KEYS.tasks,
  RHYTHMORA_STORAGE_KEYS.finance,
  RHYTHMORA_STORAGE_KEYS.habits,
  RHYTHMORA_STORAGE_KEYS.settings,
] as const
