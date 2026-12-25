import type { ReactNode } from 'react'

type FeedbackMessageProps = {
  tone: 'warning' | 'error'
  children: ReactNode
}

const toneClasses = {
  warning: 'border-amber-400/20 bg-amber-400/[0.06] text-amber-200',
  error: 'border-red-400/20 bg-red-400/[0.06] text-red-200',
}

export default function FeedbackMessage({ tone, children }: FeedbackMessageProps) {
  return (
    <p role="alert" className={`rounded-xl border px-4 py-3 text-sm ${toneClasses[tone]}`}>
      {children}
    </p>
  )
}
