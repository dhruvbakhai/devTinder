import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { AuthShell } from '../components/AuthShell'
import { Button, FormError, TextField } from '../components/ui'
import { useLogin } from '../hooks/useAuth'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const login = useLogin()
  const navigate = useNavigate()

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    // On success the server sets the httpOnly cookie, and useLogin saves the user.
    login.mutate({ email, password }, { onSuccess: () => navigate('/feed') })
  }

  return (
    <AuthShell title="Welcome back" subtitle="Log in to see who's swiping on you.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
        <TextField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
        />
        <FormError message={login.error?.message} />
        <Button type="submit" loading={login.isPending} className="w-full">
          Log in
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-white/50">
        New here?{' '}
        <Link to="/signup" className="font-semibold text-brand-400 hover:text-brand-500">
          Create an account
        </Link>
      </p>
    </AuthShell>
  )
}
