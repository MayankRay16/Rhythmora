import { CalendarDays, Menu, X } from 'lucide-react'
import type { RefObject } from 'react'
import { Link } from 'react-router'
import useSettings from '../hooks/useSettings'

type TopBarProps = {
  page: string
  menuButtonRef: RefObject<HTMLButtonElement | null>
  sidebarOpen: boolean
  onMenuClick: () => void
}

const today = new Intl.DateTimeFormat('en', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
}).format(new Date())

function getInitials(displayName: string) {
  const nameParts = displayName.trim().split(/\s+/).filter(Boolean)
  if (nameParts.length === 0) return 'G'
  if (nameParts.length > 1) {
    return `${Array.from(nameParts[0])[0]}${Array.from(nameParts[nameParts.length - 1])[0]}`.toUpperCase()
  }
  return Array.from(nameParts[0])[0].toUpperCase()
}

export default function TopBar({ page, menuButtonRef, sidebarOpen, onMenuClick }: TopBarProps) {
  const { settings } = useSettings()
  const now = new Date()
  const localDate = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-')

  return (
    <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-white/[0.06] bg-background/90 px-5 backdrop-blur-xl sm:px-8 lg:px-10">
      <div className="flex items-center gap-3">
        <button
          ref={menuButtonRef}
          type="button"
          aria-label={sidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={sidebarOpen}
          aria-controls="primary-navigation"
          onClick={onMenuClick}
          className="grid size-9 place-items-center rounded-lg text-zinc-400 transition hover:bg-white/[0.06] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:hidden"
        >
          {sidebarOpen ? <X aria-hidden="true" size={19} /> : <Menu aria-hidden="true" size={19} />}
        </button>
        <div>
          <h1 className="text-base font-semibold tracking-tight text-zinc-100">{page}</h1>
          <p className="mt-0.5 hidden text-[11px] text-zinc-400 sm:block">Your personal dashboard</p>
        </div>
      </div>
      <div className="flex items-center gap-2 text-xs text-zinc-400 sm:gap-2.5">
        <CalendarDays aria-hidden="true" size={15} className="text-zinc-400" />
        <time dateTime={localDate}>{today}</time>
        <Link
          to="/settings"
          aria-label="Open Settings"
          title="Open Settings"
          className="ml-1 inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-card text-[11px] font-medium text-zinc-300 transition hover:border-white/[0.16] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {getInitials(settings.displayName)}
        </Link>
      </div>
    </header>
  )
}
