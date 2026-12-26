import type { FeedPage, PublicUser, ReceivedRequest, User } from './types'

// An error from the backend, with its status code, like 401 or 409.
export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

// One small helper for every call. The login cookie is httpOnly, so this code never
// sees it: the browser sends it by itself, because /api is on the same site.
async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your connection.")
  }

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new ApiError(response.status, data.message ?? 'Something went wrong')
  }
  return data as T
}

export interface SignupData {
  firstName: string
  lastName?: string
  email: string
  password: string
  age?: number
  gender?: string
}

export type ProfileUpdate = Partial<
  Pick<User, 'firstName' | 'lastName' | 'gender' | 'age' | 'photoUrl' | 'about' | 'skills'>
>

// Every backend route the app uses, in one list.
export const api = {
  signup: (data: SignupData) => request<{ user: User }>('POST', '/signup', data),
  login: (email: string, password: string) =>
    request<{ user: User }>('POST', '/login', { email, password }),
  logout: () => request<{ message: string }>('POST', '/logout'),

  getProfile: () => request<{ user: User }>('GET', '/profile'),
  editProfile: (data: ProfileUpdate) => request<{ user: User }>('PATCH', '/profile/edit', data),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ message: string }>('PATCH', '/profile/password', { currentPassword, newPassword }),

  getFeed: (cursor: string | null, limit = 10) =>
    request<FeedPage>('GET', `/user/feed?limit=${limit}${cursor ? `&cursor=${cursor}` : ''}`),
  sendRequest: (status: 'interested' | 'ignored', userId: string) =>
    request<unknown>('POST', `/request/send/${status}/${userId}`),

  getReceivedRequests: () => request<{ requests: ReceivedRequest[] }>('GET', '/user/requests/received'),
  reviewRequest: (status: 'accepted' | 'rejected', requestId: string) =>
    request<unknown>('POST', `/request/review/${status}/${requestId}`),

  getConnections: () => request<{ connections: PublicUser[] }>('GET', '/user/connections'),
}
