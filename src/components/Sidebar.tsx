import { ArrowUpRight, Command } from 'lucide-react'
import { NavLink } from 'react-router'
import { navigation } from '../data/dashboard'

type SidebarProps = {
  isOpen: boolean
  onNavigate: () => void
}

export default function Sidebar({ isOpen, onNavigate }: SidebarProps) {
  return (
    <aside
      aria-label="Main sidebar"
      className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-white/[0.06] bg-sidebar px-4 py-6 transition-transform duration-200 ${
        isOpen ? 'visible translate-x-0' : 'invisible -translate-x-full md:visible md:translate-x-0'
      }`}
    >
      <a
        href="#main-content"
        className="mb-10 flex items-center gap-3 rounded-xl px-2 py-1 text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        onClick={onNavigate}
      >
        <span className="grid size-10 place-items-center rounded-xl bg-accent text-white shadow-lg shadow-accent/20">
          <Command aria-hidden="true" size={20} strokeWidth={2.2} />
        </span>
        <span>
          <span className="block text-[15px] font-semibold tracking-tight">Rhythmora</span>
          <span className="mt-0.5 block text-[11px] text-zinc-400">PERSONAL WORKSPACE</span>
        </span>
      </a>

      <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
        Workspace
      </p>
      <nav id="primary-navigation" aria-label="Primary navigation" className="space-y-1">
        {navigation.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            onClick={onNavigate}
            className={({ isActive }) =>
              `group flex min-h-11 items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                isActive
                  ? 'bg-accent/15 text-accent'
                  : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100'
              }`
            }
          >
            <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
            <span>{label}</span>
            {label === 'Overview' && (
              <span className="ml-auto size-1.5 rounded-full bg-accent" aria-hidden="true" />
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
        <div className="mb-3 flex size-8 items-center justify-center rounded-lg bg-accent-blue/10 text-accent-blue">
          <ArrowUpRight aria-hidden="true" size={17} />
        </div>
        <p className="text-sm font-medium text-zinc-200">A little better, daily.</p>
        <p className="mt-1 text-xs leading-relaxed text-zinc-400">
          Your personal space to make progress on what matters.
        </p>
      </div>
    </aside>
  )
}
