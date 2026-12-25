import { Download, Settings as SettingsIcon, Trash2, Upload } from 'lucide-react'
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import FeedbackMessage from '../components/FeedbackMessage'
import useFinance from '../hooks/useFinance'
import useHabits from '../hooks/useHabits'
import useSettings from '../hooks/useSettings'
import useTasks from '../hooks/useTasks'
import {
  clearRhythmoraData,
  createRhythmoraBackup,
  isRhythmoraBackup,
  replaceRhythmoraData,
} from '../utils/rhythmoraBackup'
import { getLocalDateString } from '../utils/localDate'
import { RHYTHMORA_STORAGE_KEYS } from '../utils/storageKeys'
import type { RhythmoraStorageData } from '../utils/rhythmoraBackup'

const fieldClassName = 'mt-1.5 min-h-11 w-full rounded-lg border border-white/[0.08] bg-background px-3 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-400 focus:border-accent/60 focus:ring-2 focus:ring-accent/20'

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'An unexpected error occurred.'
}

export default function SettingsPage() {
  const { settings, storageWarning: settingsWarning, saveDisplayName } = useSettings()
  const { tasks, storageWarning: tasksWarning } = useTasks()
  const { transactions, budgets, storageWarning: financeWarning } = useFinance()
  const { habits, storageWarning: habitsWarning } = useHabits()
  const [displayName, setDisplayName] = useState(settings.displayName)
  const [displayNameError, setDisplayNameError] = useState('')
  const [saveMessage, setSaveMessage] = useState('')
  const [dataError, setDataError] = useState('')
  const nameInputRef = useRef<HTMLInputElement>(null)
  const warnings = [...new Set([settingsWarning, tasksWarning, financeWarning, habitsWarning]
    .filter((warning): warning is string => warning !== null))]

  const handleSaveDisplayName = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedName = displayName.trim()
    if (trimmedName.toLocaleLowerCase() === 'guest') {
      setDisplayNameError('Choose a name other than Guest, or leave this blank to use the guest profile.')
      nameInputRef.current?.focus()
      return
    }

    setDisplayNameError('')
    setSaveMessage('')
    if (saveDisplayName(trimmedName)) setSaveMessage('Display name saved.')
  }

  const handleExport = () => {
    setDataError('')
    let downloadUrl: string | undefined
    let downloadLink: HTMLAnchorElement | undefined
    try {
      const data: RhythmoraStorageData = {
        [RHYTHMORA_STORAGE_KEYS.tasks]: tasks,
        [RHYTHMORA_STORAGE_KEYS.finance]: { transactions, budgets },
        [RHYTHMORA_STORAGE_KEYS.habits]: habits,
        [RHYTHMORA_STORAGE_KEYS.settings]: settings,
      }
      const backup = createRhythmoraBackup(data)
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
      downloadUrl = URL.createObjectURL(blob)
      downloadLink = document.createElement('a')
      downloadLink.href = downloadUrl
      downloadLink.download = `rhythmora-backup-${getLocalDateString()}.json`
      document.body.append(downloadLink)
      downloadLink.click()
    } catch (error) {
      setDataError(`Export failed: ${getErrorMessage(error)}`)
    } finally {
      const urlToRevoke = downloadUrl
      const linkToRemove = downloadLink
      if (urlToRevoke) {
        window.setTimeout(() => {
          linkToRemove?.remove()
          URL.revokeObjectURL(urlToRevoke)
        }, 1000)
      }
    }
  }

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    setDataError('')
    try {
      const contents = await file.text()
      let parsed: unknown
      try {
        parsed = JSON.parse(contents)
      } catch {
        setDataError('This file is not valid JSON. Your saved data was not changed.')
        return
      }

      if (!isRhythmoraBackup(parsed)) {
        setDataError('This is not a valid Rhythmora backup. Your saved data was not changed.')
        return
      }

      const confirmed = window.confirm(
        'Importing this backup will replace all current Rhythmora tasks, finance data and budgets, habits, and settings. Continue?',
      )
      if (!confirmed) return

      replaceRhythmoraData(parsed.data)
      window.location.reload()
    } catch (error) {
      setDataError(`Import failed: ${getErrorMessage(error)}`)
    } finally {
      input.value = ''
    }
  }

  const handleClearData = () => {
    setDataError('')
    if (!window.confirm(
      'Clear all saved Rhythmora tasks, finance data and budgets, habits, and settings? This cannot be undone.',
    )) return

    try {
      clearRhythmoraData()
      window.location.reload()
    } catch (error) {
      setDataError(`Could not clear Rhythmora data: ${getErrorMessage(error)}`)
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section>
        <p className="mb-2 flex items-center gap-2 text-xs font-medium text-accent">
          <SettingsIcon aria-hidden="true" size={14} />
          Make Rhythmora yours
        </p>
        <h2 className="text-2xl font-semibold tracking-tight text-zinc-100 sm:text-[28px]">Settings</h2>
        <p className="mt-2 text-sm text-zinc-400">Manage your profile and keep your data safe.</p>
      </section>

      {warnings.map((warning) => (
        <FeedbackMessage key={warning} tone="warning">{warning}</FeedbackMessage>
      ))}
      {dataError && <FeedbackMessage tone="error">{dataError}</FeedbackMessage>}

      <section className="rounded-2xl border border-white/[0.06] bg-card p-5 sm:p-6">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-zinc-100">Profile</h3>
          <p className="mt-1 text-xs text-zinc-400">Choose how Rhythmora greets you, or leave blank to use Guest.</p>
        </div>
        <form onSubmit={handleSaveDisplayName} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <div>
            <label htmlFor="settings-display-name" className="text-xs font-medium text-zinc-300">Display name</label>
            <input
              ref={nameInputRef}
              id="settings-display-name"
              autoComplete="name"
              value={displayName}
              placeholder="Your name"
              onChange={(event) => {
                setDisplayName(event.target.value)
                setSaveMessage('')
                if (displayNameError) setDisplayNameError('')
              }}
              aria-invalid={Boolean(displayNameError)}
              aria-describedby={displayNameError ? 'settings-display-name-error' : undefined}
              className={`${fieldClassName} ${displayNameError ? 'border-red-400/70' : ''}`}
            />
            {displayNameError && (
              <p id="settings-display-name-error" role="alert" className="mt-1 text-xs text-red-300">
                {displayNameError}
              </p>
            )}
            {saveMessage && <p role="status" className="mt-1 text-xs text-emerald-300">{saveMessage}</p>}
          </div>
          <button
            type="submit"
            className="min-h-11 rounded-lg bg-accent px-4 text-sm font-medium text-white transition hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Save name
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-white/[0.06] bg-card p-5 sm:p-6">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-zinc-100">Your data</h3>
          <p className="mt-1 text-xs text-zinc-400">Export a backup, restore one, or clear this browser&apos;s Rhythmora data.</p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
            <h4 className="text-sm font-medium text-zinc-200">Export data</h4>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
              Download tasks, transactions, budgets, habits, and settings as one dated JSON backup.
            </p>
            <button
              type="button"
              onClick={handleExport}
              className="mt-4 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 text-xs font-medium text-zinc-200 transition hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Download aria-hidden="true" size={14} />
              Download backup
            </button>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
            <h4 className="text-sm font-medium text-zinc-200">Import data</h4>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
              Importing a valid backup replaces all current Rhythmora data. The file is validated before anything changes.
            </p>
            <label
              htmlFor="settings-backup-file"
              className="mt-4 inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 text-xs font-medium text-zinc-200 transition hover:bg-white/[0.06] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent"
            >
              <Upload aria-hidden="true" size={14} />
              Choose JSON backup
            </label>
            <input
              id="settings-backup-file"
              type="file"
              accept=".json,application/json"
              onChange={handleImport}
              className="sr-only"
            />
          </div>
        </div>
        <div className="mt-3 flex flex-col gap-3 rounded-xl border border-red-400/15 bg-red-400/[0.025] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h4 className="text-sm font-medium text-zinc-200">Clear all data</h4>
            <p className="mt-1 text-xs text-zinc-400">Removes only Rhythmora data stored in this browser.</p>
          </div>
          <button
            type="button"
            onClick={handleClearData}
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-red-400/20 px-3 text-xs font-medium text-red-200 transition hover:bg-red-400/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300"
          >
            <Trash2 aria-hidden="true" size={14} />
            Clear Rhythmora data
          </button>
        </div>
      </section>
    </div>
  )
}
