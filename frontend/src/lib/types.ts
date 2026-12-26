// The shapes the backend sends. Kept in one place so every page agrees.

export type Gender = 'male' | 'female' | 'other'

// What anyone can see about a user.
export interface PublicUser {
  id: string
  firstName: string
  lastName?: string
  gender?: Gender | null
  age?: number | null
  photoUrl?: string
  about?: string
  skills?: string[]
}

// What I see about myself.
export interface User extends PublicUser {
  email: string
}

export interface ReceivedRequest {
  id: string
  createdAt: string
  fromUser: PublicUser
}

export interface FeedPage {
  users: PublicUser[]
  nextCursor: string | null
}
