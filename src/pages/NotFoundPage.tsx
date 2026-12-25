import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <section className="mx-auto grid min-h-[50vh] max-w-xl place-items-center text-center">
      <div>
        <p className="text-sm font-semibold text-accent">404</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-100">Page not found</h2>
        <p className="mt-2 text-sm text-zinc-400">
          The page you’re looking for doesn’t exist or may have moved.
        </p>
        <Link
          to="/"
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-white transition hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <ArrowLeft aria-hidden="true" size={15} />
          Back to Overview
        </Link>
      </div>
    </section>
  )
}
