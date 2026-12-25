import { ArrowUpRight, type LucideIcon } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'
import { navigation, type Section } from '../data/dashboard'

type ComingSoonPageProps = {
  section: Exclude<Section, 'Overview'>
}

export default function ComingSoonPage({ section }: ComingSoonPageProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const page = navigation.find((item) => item.path === location.pathname)
  const Icon: LucideIcon = page?.icon ?? ArrowUpRight

  return (
    <section className="grid min-h-[65vh] place-items-center">
      <div className="max-w-sm text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-accent/15 bg-accent/10 text-accent">
          <Icon aria-hidden="true" size={23} strokeWidth={1.7} />
        </span>
        <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">LifeOS / {section}</p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-100">{section}</h2>
        <p className="mt-2 text-sm leading-relaxed text-zinc-500">
          This part of your workspace is taking shape. Check back soon for something thoughtful.
        </p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-6 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-4 text-xs font-medium text-zinc-300 transition hover:border-white/[0.14] hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Back to overview <ArrowUpRight aria-hidden="true" size={14} />
        </button>
      </div>
    </section>
  )
}
