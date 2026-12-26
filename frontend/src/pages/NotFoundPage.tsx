import { Compass } from 'lucide-react'
import { Link, useRouteError } from 'react-router'
import { EmptyState } from '../components/ui'

export function NotFoundPage() {
  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <EmptyState
        icon={Compass}
        title="404: page not found"
        text="This page swiped left on you. Let's get you back."
        action={<HomeLink />}
      />
    </div>
  )
}

// Shown if a page crashes, instead of a blank screen.
export function RouteErrorPage() {
  const error = useRouteError()
  console.error(error)
  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <EmptyState icon={Compass} title="Something broke" text="Sorry, this page hit an error. Try going home." action={<HomeLink />} />
    </div>
  )
}

function HomeLink() {
  return (
    <Link
      to="/"
      className="inline-flex rounded-xl bg-linear-to-r from-brand-500 to-orange-400 px-5 py-3 text-sm font-semibold shadow-lg shadow-brand-500/25"
    >
      Take me home
    </Link>
  )
}
