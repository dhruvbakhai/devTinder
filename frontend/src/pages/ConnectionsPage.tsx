import { useQuery } from '@tanstack/react-query'
import { Search, Users } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Avatar } from '../components/Avatar'
import { EmptyState, ErrorState, Page, PageHeader, SkillChips } from '../components/ui'
import { userSubtitle } from '../lib/format'
import { api } from '../lib/api'

export function ConnectionsPage() {
  const connections = useQuery({ queryKey: ['connections'], queryFn: api.getConnections })
  const [search, setSearch] = useState('')

  const all = connections.data?.connections ?? []
  // Filter by name or skill, as you type.
  const term = search.trim().toLowerCase()
  const shown = all.filter((user) =>
    [user.firstName, user.lastName, ...(user.skills ?? [])].some((text) => text?.toLowerCase().includes(term)),
  )

  return (
    <Page>
      <PageHeader title="Connections" subtitle={all.length ? `${all.length} developer${all.length === 1 ? '' : 's'} in your network` : 'Your matches live here.'}>
        {all.length > 0 && (
          <label className="relative w-full sm:w-64">
            <span className="sr-only">Search connections</span>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-white/40" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or skill"
              className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pr-4 pl-10 text-sm placeholder:text-white/30 focus:border-brand-400/60 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
            />
          </label>
        )}
      </PageHeader>

      {connections.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="skeleton h-40 rounded-3xl" />
          ))}
        </div>
      ) : connections.isError ? (
        <ErrorState error={connections.error} onRetry={() => connections.refetch()} />
      ) : all.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No connections yet"
          text="Accept a request, or get someone to accept yours, and they'll appear here."
          action={
            <Link to="/feed" className="font-semibold text-brand-400 hover:text-brand-500">
              Start swiping →
            </Link>
          }
        />
      ) : shown.length === 0 ? (
        <p className="py-12 text-center text-white/50">Nobody matches “{search}”.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((user, index) => (
            <motion.li
              key={user.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(index * 0.05, 0.4) }}
              whileHover={{ y: -4 }}
              className="glass group rounded-3xl p-5 transition-colors hover:border-brand-400/30"
            >
              <div className="flex items-center gap-4">
                <div className="relative">
                  <Avatar user={user} className="size-16 rounded-2xl" />
                  <span className="absolute -right-1 -bottom-1 size-4 rounded-full bg-emerald-400 ring-4 ring-ink-950" title="Connected" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-lg font-bold">
                    {user.firstName} {user.lastName}
                  </p>
                  <p className="text-sm text-white/40">{userSubtitle(user) || 'Developer'}</p>
                </div>
              </div>
              {user.about && <p className="mt-4 line-clamp-2 text-sm text-white/60">{user.about}</p>}
              <div className="mt-4">
                <SkillChips skills={user.skills} max={4} />
              </div>
            </motion.li>
          ))}
        </ul>
      )}
    </Page>
  )
}
