import type { PublicUser } from '../lib/types'
import { Avatar } from './Avatar'
import { userSubtitle } from '../lib/format'
import { SkillChips } from './ui'

// The big photo card: used in the feed, and as the live preview on the profile page.
export function ProfileCard({ user }: { user: PublicUser }) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[2rem] bg-ink-800 shadow-2xl shadow-black/50 ring-1 ring-white/10 select-none">
      <Avatar user={user} className="pointer-events-none absolute inset-0 h-full w-full" />
      {/* Dark fade at the bottom, so the white text is easy to read on any photo. */}
      <div className="absolute inset-0 bg-linear-to-t from-black from-15% via-black/70 via-40% to-transparent to-70%" />
      <div className="absolute inset-x-0 bottom-0 space-y-2 p-6">
        <h2 className="text-3xl font-extrabold tracking-tight">
          {user.firstName} {user.lastName}
          {user.age && <span className="ml-2 text-2xl font-medium text-white/70">{user.age}</span>}
        </h2>
        {user.gender && <p className="text-sm text-white/60">{userSubtitle({ gender: user.gender })}</p>}
        {user.about && <p className="line-clamp-3 text-sm text-white/80">{user.about}</p>}
        <SkillChips skills={user.skills} max={5} />
      </div>
    </div>
  )
}
