import { useEffect, useState } from 'react'
import { DEFAULT_DISPLAY_NAME, type RhythmoraSettings } from '../types/settings'
import { isRhythmoraSettings } from '../utils/dataValidation'
import { RHYTHMORA_STORAGE_KEYS } from '../utils/storageKeys'

const STORAGE_WARNING = 'Browser storage is unavailable. Your display name will only be kept until you leave this page.'
const SETTINGS_UPDATED_EVENT = 'rhythmora:settings-updated'

type StoredSettings = {
  settings: RhythmoraSettings
  warning: string | null
}

function readStoredSettings(): StoredSettings {
  if (typeof window === 'undefined') {
    return { settings: { displayName: DEFAULT_DISPLAY_NAME }, warning: null }
  }

  let stored: string | null
  try {
    stored = window.localStorage.getItem(RHYTHMORA_STORAGE_KEYS.settings)
  } catch {
    return { settings: { displayName: DEFAULT_DISPLAY_NAME }, warning: STORAGE_WARNING }
  }

  if (stored === null) return { settings: { displayName: DEFAULT_DISPLAY_NAME }, warning: null }

  let parsed: unknown
  try {
    parsed = JSON.parse(stored)
  } catch {
    return {
      settings: { displayName: DEFAULT_DISPLAY_NAME },
      warning: 'Saved settings could not be read. Saving your display name will replace them.',
    }
  }

  if (!isRhythmoraSettings(parsed)) {
    return {
      settings: { displayName: DEFAULT_DISPLAY_NAME },
      warning: 'Saved settings were not in the expected format. Saving your display name will replace them.',
    }
  }

  return { settings: { displayName: parsed.displayName.trim() }, warning: null }
}

export default function useSettings() {
  const [storedSettings] = useState(readStoredSettings)
  const [settings, setSettings] = useState(storedSettings.settings)
  const [storageWarning, setStorageWarning] = useState(storedSettings.warning)

  useEffect(() => {
    const refreshSettings = () => {
      const current = readStoredSettings()
      setSettings(current.settings)
      setStorageWarning(current.warning)
    }
    window.addEventListener(SETTINGS_UPDATED_EVENT, refreshSettings)
    return () => window.removeEventListener(SETTINGS_UPDATED_EVENT, refreshSettings)
  }, [])

  const saveDisplayName = (displayName: string) => {
    const nextSettings = { displayName: displayName.trim() }
    try {
      window.localStorage.setItem(RHYTHMORA_STORAGE_KEYS.settings, JSON.stringify(nextSettings))
      setSettings(nextSettings)
      setStorageWarning(null)
      window.dispatchEvent(new Event(SETTINGS_UPDATED_EVENT))
      return true
    } catch {
      setStorageWarning(STORAGE_WARNING)
      return false
    }
  }

  return { settings, storageWarning, saveDisplayName }
}
