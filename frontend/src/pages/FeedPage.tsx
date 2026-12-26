import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Heart, RotateCw, Sparkles, X } from 'lucide-react'
import { AnimatePresence, motion, useMotionValue, useTransform, type PanInfo } from 'motion/react'
import { useEffect, useState, type ReactNode } from 'react'
import { ProfileCard } from '../components/ProfileCard'
import { Button, EmptyState, ErrorState, FormError, Page, PageHeader } from '../components/ui'
import { api, ApiError } from '../lib/api'
import type { PublicUser } from '../lib/types'

type Swipe = 'interested' | 'ignored'
const FEED_KEY = ['feed']

const isAlreadySwiped = (error: Error) => error instanceof ApiError && error.status === 409

export function FeedPage() {
  const queryClient = useQueryClient()
  // Which way the last card flew out: 1 = right (interested), -1 = left (ignored).
  const [direction, setDirection] = useState(1)
  const [swipedIds, setSwipedIds] = useState<string[]>([])

  // Loads the feed 10 people at a time. Each page tells us the cursor for the next one.
  const feed = useInfiniteQuery({
    queryKey: FEED_KEY,
    queryFn: ({ pageParam }) => api.getFeed(pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    gcTime: 0, // forget the feed when we leave, so coming back never shows old cards
  })

  const loaded = feed.data?.pages.flatMap((page) => page.users) ?? []
  const users = loaded.filter((user) => !swipedIds.includes(user.id))

  // When only 2 cards are left, quietly load the next page so the stack never runs dry.
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = feed
  useEffect(() => {
    if (users.length <= 2 && hasNextPage && !isFetchingNextPage) fetchNextPage()
  }, [users.length, hasNextPage, isFetchingNextPage, fetchNextPage])

  const swipe = useMutation({
    mutationFn: ({ status, user }: { status: Swipe; user: PublicUser }) => api.sendRequest(status, user.id),
    // Hide the card right away, before the server answers. It feels instant.
    onMutate: ({ user }) => setSwipedIds((ids) => [...ids, user.id]),
    // 409 means "already swiped", so the card should stay gone. For anything else, bring it back.
    onError: (error, { user }) => {
      if (!isAlreadySwiped(error)) setSwipedIds((ids) => ids.filter((id) => id !== user.id))
    },
  })

  const handleSwipe = (status: Swipe) => {
    const top = users[0]
    if (!top) return
    setDirection(status === 'interested' ? 1 : -1)
    swipe.mutate({ status, user: top })
  }

  // Arrow keys work too: left = ignore, right = interested.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat) return // holding the key down must not swipe everyone
      if (event.key === 'ArrowLeft') handleSwipe('ignored')
      if (event.key === 'ArrowRight') handleSwipe('interested')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <Page>
      <PageHeader title="Discover" subtitle="Swipe right to connect, left to pass." />

      {feed.isPending ? (
        <CardSkeleton />
      ) : feed.isError ? (
        <ErrorState error={feed.error} onRetry={() => feed.refetch()} />
      ) : users.length === 0 ? (
        isFetchingNextPage ? (
          <CardSkeleton />
        ) : (
          <EmptyState
            icon={Sparkles}
            title="You've seen everyone"
            text="No new developers right now. Check back soon, new people join every day."
            action={
              <Button variant="secondary" onClick={() => queryClient.resetQueries({ queryKey: FEED_KEY })}>
                <RotateCw className="size-4" /> Refresh
              </Button>
            }
          />
        )
      ) : (
        <div className="mx-auto flex max-w-sm flex-col items-center">
          {/* The card stack. Only the top two are drawn: the one you see and the one behind it. */}
          <div className="relative aspect-[3/4] w-full">
            <AnimatePresence custom={direction}>
              {users
                .slice(0, 2)
                .reverse()
                .map((user) => (
                  <SwipeCard key={user.id} user={user} isTop={user.id === users[0].id} onSwipe={handleSwipe} />
                ))}
            </AnimatePresence>
          </div>

          <div className="mt-8 flex items-center gap-6">
            <ActionButton label="Ignore" onClick={() => handleSwipe('ignored')} className="size-16 text-white/80 hover:text-white">
              <X className="size-7" strokeWidth={2.5} />
            </ActionButton>
            <ActionButton
              label="Interested"
              onClick={() => handleSwipe('interested')}
              className="size-20 bg-linear-to-br from-brand-500 to-orange-400 shadow-lg shadow-brand-500/40"
            >
              <Heart className="size-9 fill-white" />
            </ActionButton>
          </div>
          <p className="mt-4 hidden text-xs text-white/30 sm:block">Tip: use the ← and → keys</p>
          <div className="mt-4 w-full">
            <FormError message={swipe.error && !isAlreadySwiped(swipe.error) ? swipe.error.message : null} />
          </div>
        </div>
      )}
    </Page>
  )
}

// A card you can drag. Past 120px (or a fast flick) it counts as a swipe.
function SwipeCard({ user, isTop, onSwipe }: { user: PublicUser; isTop: boolean; onSwipe: (status: Swipe) => void }) {
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-200, 200], [-14, 14])
  const likeOpacity = useTransform(x, [30, 120], [0, 1])
  const nopeOpacity = useTransform(x, [-120, -30], [1, 0])

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x > 120 || info.velocity.x > 600) onSwipe('interested')
    else if (info.offset.x < -120 || info.velocity.x < -600) onSwipe('ignored')
  }

  return (
    <motion.div
      className={`absolute inset-0 ${isTop ? 'cursor-grab active:cursor-grabbing' : ''}`}
      style={{ x, rotate }}
      drag={isTop ? 'x' : false}
      dragSnapToOrigin
      onDragEnd={handleDragEnd}
      initial={{ scale: 0.92, y: 20, opacity: 0 }}
      animate={{ scale: isTop ? 1 : 0.94, y: isTop ? 0 : 18, opacity: 1 }}
      exit="exit"
      variants={{
        // "custom" is the direction from AnimatePresence, so the card flies the right way.
        exit: (dir: number) => ({ x: dir * 520, rotate: dir * 24, opacity: 0, transition: { duration: 0.35 } }),
      }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      aria-hidden={!isTop}
    >
      <ProfileCard user={user} />
      {isTop && (
        <>
          <motion.span style={{ opacity: likeOpacity }} className="absolute top-8 left-6 -rotate-12 rounded-xl border-4 border-emerald-400 px-3 py-1 text-3xl font-black tracking-widest text-emerald-400">
            LIKE
          </motion.span>
          <motion.span style={{ opacity: nopeOpacity }} className="absolute top-8 right-6 rotate-12 rounded-xl border-4 border-rose-500 px-3 py-1 text-3xl font-black tracking-widest text-rose-500">
            NOPE
          </motion.span>
        </>
      )}
    </motion.div>
  )
}

function ActionButton({ label, onClick, className, children }: { label: string; onClick: () => void; className: string; children: ReactNode }) {
  return (
    <motion.button
      onClick={onClick}
      aria-label={label}
      title={label}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.9 }}
      className={`glass grid place-items-center rounded-full transition-colors ${className}`}
    >
      {children}
    </motion.button>
  )
}

function CardSkeleton() {
  return (
    <div className="mx-auto max-w-sm" role="status" aria-label="Loading">
      <div className="skeleton aspect-[3/4] w-full rounded-[2rem]" />
      <div className="mt-8 flex justify-center gap-6">
        <div className="skeleton size-16 rounded-full" />
        <div className="skeleton size-20 rounded-full" />
      </div>
    </div>
  )
}
