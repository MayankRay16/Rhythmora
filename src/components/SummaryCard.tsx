import type { LucideIcon } from 'lucide-react'

type SummaryCardProps = {
  label: string
  value: string
  detail: string
  change: string
  icon: LucideIcon
  tone: 'accent' | 'blue'
}

export default function SummaryCard({ label, value, detail, change, icon: Icon, tone }: SummaryCardProps) {
  const toneClass = tone === 'accent'
    ? 'bg-accent/10 text-accent'
    : 'bg-accent-blue/10 text-accent-blue'

  return (
    <article className="rounded-2xl border border-white/[0.06] bg-card p-5 transition-colors hover:border-white/[0.1] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[12px] font-medium text-zinc-400">{label}</p>
          <p className="mt-3 text-[26px] font-semibold leading-none tracking-tight text-zinc-100">{value}</p>
        </div>
        <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${toneClass}`}>
          <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
        </span>
      </div>
      <p className="mt-3 text-[11px] text-zinc-400">{detail}</p>
      <p className="mt-3 border-t border-white/[0.06] pt-3 text-[11px] font-medium text-zinc-400">{change}</p>
    </article>
  )
}
