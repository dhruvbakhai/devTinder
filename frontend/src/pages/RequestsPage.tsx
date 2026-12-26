import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Inbox, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router'
import { Avatar } from '../components/Avatar'
import { EmptyState, ErrorState, FormError, ListSkeleton, Page, PageHeader, SkillChips } from '../components/ui'
import { userSubtitle } from '../lib/format'
import { api } from '../lib/api'
import type { ReceivedRequest } from '../lib/types'

const REQUESTS_KEY = ['requests']

export function RequestsPage() {
  const queryClient = useQueryClient()
  const requests = useQuery({ queryKey: REQUESTS_KEY, queryFn: api.getReceivedRequests })

  const review = useMutation({
    mutationFn: ({ status, requestId }: { status: 'accepted' | 'rejected'; requestId: string }) =>
      api.reviewRequest(status, requestId),
    // Remove the row right away. The list animates it out.
    onMutate: ({ requestId }) => {
      queryClient.setQueryData<{ requests: ReceivedRequest[] }>(REQUESTS_KEY, (data) =>
        data && { requests: data.requests.filter((r) => r.id !== requestId) },
      )
    },
    // A new match means the connections list is out of date.
    onSuccess: (_, { status }) => {
      if (status === 'accepted') queryClient.invalidateQueries({ queryKey: ['connections'] })
    },
    // If it failed, load the real list again so the row comes back.
    onError: () => queryClient.invalidateQueries({ queryKey: REQUESTS_KEY }),
  })

  const list = requests.data?.requests ?? []

  return (
    <Page>
      <PageHeader title="Requests" subtitle="Developers who want to connect with you." />
      <FormError message={review.error?.message} />

      {requests.isPending ? (
        <ListSkeleton />
      ) : requests.isError ? (
        <ErrorState error={requests.error} onRetry={() => requests.refetch()} />
      ) : list.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No requests yet"
          text="When someone swipes right on you, they'll show up here."
          action={
            <Link to="/feed" className="font-semibold text-brand-400 hover:text-brand-500">
              Go discover people →
            </Link>
          }
        />
      ) : (
        <ul className="mt-4 space-y-3">
          <AnimatePresence initial={false}>
            {list.map((item) => (
              <motion.li
                key={item.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: 80, transition: { duration: 0.25 } }}
                className="glass flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <Avatar user={item.fromUser} className="size-16 shrink-0 rounded-2xl" />
                  <div className="min-w-0 space-y-1.5">
                    <p className="truncate font-bold">
                      {item.fromUser.firstName} {item.fromUser.lastName}
                      <span className="ml-2 text-sm font-normal text-white/40">{userSubtitle(item.fromUser)}</span>
                    </p>
                    {item.fromUser.about && <p className="line-clamp-2 text-sm text-white/60">{item.fromUser.about}</p>}
                    <SkillChips skills={item.fromUser.skills} max={4} />
                  </div>
                </div>
                <div className="flex gap-2 sm:shrink-0">
                  <button
                    onClick={() => review.mutate({ status: 'rejected', requestId: item.id })}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white/5 px-4 py-2.5 text-sm font-semibold text-white/80 ring-1 ring-white/10 transition hover:bg-white/10 active:scale-95 sm:flex-none"
                  >
                    <X className="size-4" /> Reject
                  </button>
                  <button
                    onClick={() => review.mutate({ status: 'accepted', requestId: item.id })}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-linear-to-r from-brand-500 to-orange-400 px-4 py-2.5 text-sm font-semibold shadow-lg shadow-brand-500/20 transition hover:brightness-110 active:scale-95 sm:flex-none"
                  >
                    <Check className="size-4" /> Accept
                  </button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </Page>
  )
}
