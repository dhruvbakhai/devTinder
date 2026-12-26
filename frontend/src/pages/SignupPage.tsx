import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { AuthShell } from '../components/AuthShell'
import { Button, FormError, GenderSelect, TextField } from '../components/ui'
import { useLogin, useSignup } from '../hooks/useAuth'

const emptyForm = { firstName: '', lastName: '', email: '', password: '', age: '', gender: '' }

export function SignupPage() {
  const [form, setForm] = useState(emptyForm)
  const signup = useSignup()
  const login = useLogin()
  const navigate = useNavigate()

  // One change handler for every field: it uses the input's name.
  const update = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [event.target.name]: event.target.value })

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    try {
      await signup.mutateAsync({
        firstName: form.firstName,
        lastName: form.lastName || undefined,
        email: form.email,
        password: form.password,
        age: form.age ? Number(form.age) : undefined,
        gender: form.gender || undefined,
      })
      // Signup doesn't log you in, so log in right away with the same details.
      await login.mutateAsync({ email: form.email, password: form.password })
      navigate('/feed')
    } catch {
      // The error is already on signup.error or login.error, and shown below.
    }
  }

  const error = signup.error ?? login.error

  return (
    <AuthShell title="Create your account" subtitle="It takes less than a minute.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <TextField label="First name" name="firstName" required maxLength={50} autoComplete="given-name" value={form.firstName} onChange={update} />
          <TextField label="Last name" name="lastName" maxLength={50} autoComplete="family-name" value={form.lastName} onChange={update} />
        </div>
        <TextField label="Email" name="email" type="email" required autoComplete="email" value={form.email} onChange={update} placeholder="you@example.com" />
        <TextField
          label="Password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={form.password}
          onChange={update}
          hint="At least 8 characters, with upper and lower case letters, a number and a symbol."
        />
        <div className="grid grid-cols-[2fr_3fr] gap-3">
          <TextField label="Age" name="age" type="number" min={18} max={120} value={form.age} onChange={update} />
          <GenderSelect value={form.gender} onChange={update} />
        </div>
        <FormError message={error?.message} />
        <Button type="submit" loading={signup.isPending || login.isPending} className="w-full">
          Sign up
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-white/50">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand-400 hover:text-brand-500">
          Log in
        </Link>
      </p>
    </AuthShell>
  )
}
