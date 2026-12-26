import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, ApiError, type SignupData } from '../lib/api'
import { ME_KEY } from '../lib/queryClient'
import type { User } from '../lib/types'

// Who is logged in? Asks GET /profile once. A 401 simply means "nobody", not an error.
export function useCurrentUser() {
  return useQuery<User | null>({
    queryKey: ME_KEY,
    queryFn: async () => {
      try {
        const { user } = await api.getProfile()
        return user
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null
        throw error
      }
    },
    staleTime: Infinity, // only changes when we log in, log out or edit the profile
  })
}

export function useLogin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      api.login(email, password),
    // The server set the cookie. We keep only the user object, never a token.
    onSuccess: ({ user }) => queryClient.setQueryData(ME_KEY, user),
  })
}

export function useSignup() {
  return useMutation({
    mutationFn: (data: SignupData) => api.signup(data),
  })
}

export function useLogout() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.logout,
    // Forget everything we loaded for this user, so the next user starts clean.
    // Only on success: if the call failed, the cookie is still there.
    onSuccess: () => {
      queryClient.removeQueries()
      queryClient.setQueryData(ME_KEY, null)
    },
  })
}
