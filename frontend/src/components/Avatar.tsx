import { useState } from 'react'
import { fallbackAvatar } from '../lib/format'
import type { PublicUser } from '../lib/types'

interface AvatarProps {
  user: Pick<PublicUser, 'id' | 'firstName' | 'photoUrl'>
  className?: string
}

export function Avatar({ user, className = 'size-12 rounded-2xl' }: AvatarProps) {
  // If the user's own photo link is broken, show the made-up face instead.
  // We remember which link broke, so a new link gets a fresh try.
  const [brokenUrl, setBrokenUrl] = useState<string>()
  const src = user.photoUrl && user.photoUrl !== brokenUrl ? user.photoUrl : fallbackAvatar(user.id)

  return (
    <img
      src={src}
      alt={user.firstName}
      loading="lazy"
      onError={() => setBrokenUrl(user.photoUrl)}
      className={`${className} bg-ink-800 object-cover`}
    />
  )
}
