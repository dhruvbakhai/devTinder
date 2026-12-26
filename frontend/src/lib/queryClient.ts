import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { ApiError } from './api'

// The key that holds the logged-in user (or null when logged out).
export const ME_KEY = ['me'] as const

// If any call says 401, the cookie is gone or expired: mark the user as logged out.
// The protected pages see that and send them to the login page.
function logOutOn401(error: Error) {
  if (error instanceof ApiError && error.status === 401) {
    queryClient.setQueryData(ME_KEY, null)
  }
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: logOutOn401 }),
  mutationCache: new MutationCache({ onError: logOutOn401 }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Don't retry "you are not allowed" or "not found". Retry network errors twice.
      retry: (failureCount, error) =>
        !(error instanceof ApiError && error.status >= 400 && error.status < 500) && failureCount < 2,
    },
  },
})
