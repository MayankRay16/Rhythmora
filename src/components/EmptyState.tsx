import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

type EmptyStateProps = {
  title: string
  description: string
  icon?: LucideIcon
  action?: ReactNode
  className?: string
}

export default function EmptyState({
  title,
  description,
  icon: Icon,
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <section className={`grid place-items-center rounded-xl border border-dashed border-white/[0.08] bg-white/[0.015] px-4 py-8 text-center ${className}`}>
      <div className="max-w-sm">
        {Icon && (
          <span className="mx-auto grid size-12 place-items-center rounded-xl bg-accent/10 text-accent">
            <Icon aria-hidden="true" size={21} />
          </span>
        )}
        <h3 className={`${Icon ? 'mt-4' : ''} text-sm font-semibold text-zinc-200`}>{title}</h3>
        <p className="mt-1.5 text-sm text-zinc-400">{description}</p>
        {action && <div className="mt-4">{action}</div>}
      </div>
    </section>
  )
}
