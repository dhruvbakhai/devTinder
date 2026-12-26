import { useQuery } from '@tanstack/react-query'
import { Flame, Inbox, LogOut, UserRound, Users } from 'lucide-react'
import { motion } from 'motion/react'
import { Navigate, NavLink, Outlet } from 'react-router'
import { useCurrentUser, useLogout } from '../hooks/useAuth'
import { api } from '../lib/api'
import { Avatar } from './Avatar'
import { Logo } from './Logo'
import { ErrorState, FormError, FullPageSpinner } from './ui'

const links = [
  { to: '/feed', label: 'Discover', icon: Flame },
  { to: '/requests', label: 'Requests', icon: Inbox },
  { to: '/connections', label: 'Connections', icon: Users },
  { to: '/profile', label: 'Profile', icon: UserRound },
]

// The frame around every page you see when logged in: top bar on big screens,
// tab bar at the bottom on phones. Sends logged-out visitors to /login.
export function AppLayout() {
  const { data: user, isPending, error, refetch } = useCurrentUser()
  const logout = useLogout()

  // The red number on "Requests". Shares its cache with the Requests page.
  const { data: requests } = useQuery({
    queryKey: ['requests'],
    queryFn: api.getReceivedRequests,
    enabled: !!user,
    select: (data) => data.requests.length,
  })

  if (isPending) return <FullPageSpinner />
  // The server is down: that is not the same as being logged out.
  if (error && !user) {
    return (
      <div className="grid min-h-dvh place-items-center px-4">
        <ErrorState error={error} onRetry={() => refetch()} />
      </div>
    )
  }
  // This also runs after logging out, because useLogout sets the user to null.
  if (!user) return <Navigate to="/login" replace />

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-white/5 bg-ink-950/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Logo />

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} className="relative rounded-xl px-4 py-2 text-sm font-semibold">
                {({ isActive }) => (
                  <>
                    {/* The pill slides from tab to tab, thanks to the shared layoutId. */}
                    {isActive && (
                      <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-xl bg-white/10" transition={{ type: 'spring', bounce: 0.25, duration: 0.5 }} />
                    )}
                    <span className={`relative flex items-center gap-2 ${isActive ? 'text-white' : 'text-white/60 hover:text-white'}`}>
                      <link.icon className="size-4" />
                      {link.label}
                      {link.to === '/requests' && <Badge count={requests} />}
                    </span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <NavLink to="/profile" className="hidden items-center gap-2 rounded-full py-1 pr-3 pl-1 hover:bg-white/5 sm:flex">
              <Avatar user={user} className="size-8 rounded-full" />
              <span className="text-sm font-medium text-white/80">{user.firstName}</span>
            </NavLink>
            <button
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              className="grid size-10 place-items-center rounded-xl text-white/60 transition hover:bg-white/10 hover:text-white"
              aria-label="Log out"
              title="Log out"
            >
              <LogOut className="size-5" />
            </button>
          </div>
        </div>
      </header>

      {logout.error && (
        <div className="mx-auto max-w-5xl px-4 pt-4 sm:px-6">
          <FormError message={`Could not log out. ${logout.error.message}`} />
        </div>
      )}

      <Outlet />

      {/* Phone tab bar. pb-[env(...)] keeps it above the iPhone home bar. */}
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-white/5 bg-ink-950/80 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
      >
        <div className="grid grid-cols-4">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className="relative flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold">
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span layoutId="tab-dot" className="absolute top-0 h-0.5 w-10 rounded-full bg-linear-to-r from-brand-500 to-orange-400" />
                  )}
                  <span className="relative">
                    <link.icon className={`size-6 transition ${isActive ? 'text-brand-400' : 'text-white/50'}`} />
                    {link.to === '/requests' && <Badge count={requests} floating />}
                  </span>
                  <span className={isActive ? 'text-white' : 'text-white/50'}>{link.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}

function Badge({ count, floating = false }: { count?: number; floating?: boolean }) {
  if (!count) return null
  return (
    <motion.span
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      aria-label={`${count} new`}
      className={`grid min-w-5 place-items-center rounded-full bg-brand-500 px-1.5 text-[10px] leading-5 font-bold text-white ${floating ? 'absolute -top-1.5 -right-3' : ''}`}
    >
      {count > 9 ? '9+' : count}
    </motion.span>
  )
}

// Login and signup pages: if you're already logged in, go straight to the feed.
export function GuestLayout() {
  const { data: user, isPending } = useCurrentUser()
  if (isPending) return <FullPageSpinner />
  if (user) return <Navigate to="/feed" replace />
  return <Outlet />
}
