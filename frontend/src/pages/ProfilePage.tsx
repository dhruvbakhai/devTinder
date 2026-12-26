import { useMutation, useQueryClient } from '@tanstack/react-query'
import { KeyRound, Mail, UserPen } from 'lucide-react'
import { motion } from 'motion/react'
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { ProfileCard } from '../components/ProfileCard'
import { Button, FormError, FormSuccess, GenderSelect, Page, PageHeader, TextField } from '../components/ui'
import { useCurrentUser } from '../hooks/useAuth'
import { api, type ProfileUpdate } from '../lib/api'
import { ME_KEY } from '../lib/queryClient'
import type { Gender, User } from '../lib/types'

const tabs = [
  { id: 'edit', label: 'Edit profile', icon: UserPen },
  { id: 'password', label: 'Password', icon: KeyRound },
] as const

export function ProfilePage() {
  // AppLayout only shows this page when someone is logged in, so user is always set here.
  const { data: user } = useCurrentUser()
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('edit')

  if (!user) return null

  return (
    <Page>
      <PageHeader title="My profile" subtitle="This is how other developers see you." />
      <div className="grid gap-8 lg:grid-cols-[22rem_1fr]">
        <EditOrPassword user={user} tab={tab} setTab={setTab} />
      </div>
    </Page>
  )
}

function EditOrPassword({
  user,
  tab,
  setTab,
}: {
  user: User
  tab: 'edit' | 'password'
  setTab: (tab: 'edit' | 'password') => void
}) {
  // The form's values. The preview card on the left reads them too, so it updates as you type.
  const [form, setForm] = useState(() => toForm(user))
  const preview = { ...user, ...fromForm(form) }

  return (
    <>
      <div className="mx-auto w-full max-w-xs lg:sticky lg:top-24 lg:max-w-none lg:self-start">
        <div className="aspect-[3/4]">
          <ProfileCard user={preview} />
        </div>
        <p className="mt-3 flex items-center justify-center gap-2 text-sm text-white/40">
          <Mail className="size-4" /> {user.email} · only you can see this
        </p>
      </div>

      <div className="glass rounded-3xl p-5 sm:p-7">
        <div role="tablist" className="mb-6 flex gap-1 rounded-xl bg-white/5 p-1">
          {tabs.map((item) => (
            <button
              key={item.id}
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className="relative flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold"
            >
              {tab === item.id && <motion.span layoutId="profile-tab" className="absolute inset-0 rounded-lg bg-white/10" />}
              <span className={`relative flex items-center gap-2 ${tab === item.id ? 'text-white' : 'text-white/50'}`}>
                <item.icon className="size-4" /> {item.label}
              </span>
            </button>
          ))}
        </div>
        {tab === 'edit' ? <EditProfileForm form={form} setForm={setForm} /> : <ChangePasswordForm />}
      </div>
    </>
  )
}

// The form keeps everything as text. These two turn a user into form text and back.
type FormValues = ReturnType<typeof toForm>

function toForm(user: User) {
  return {
    firstName: user.firstName,
    lastName: user.lastName ?? '',
    age: user.age?.toString() ?? '',
    gender: user.gender ?? '',
    photoUrl: user.photoUrl ?? '',
    about: user.about ?? '',
    skills: user.skills?.join(', ') ?? '',
  }
}

function fromForm(form: FormValues): ProfileUpdate {
  return {
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    // null clears a value the user removed.
    age: form.age ? Number(form.age) : null,
    gender: (form.gender || null) as Gender | null,
    photoUrl: form.photoUrl.trim(),
    about: form.about.trim(),
    // "react, node , ts" becomes ["react", "node", "ts"], without blanks or repeats.
    skills: [...new Set(form.skills.split(',').map((s) => s.trim()).filter(Boolean))],
  }
}

function EditProfileForm({ form, setForm }: { form: FormValues; setForm: (form: FormValues) => void }) {
  const queryClient = useQueryClient()
  const [saved, setSaved] = useState(false)

  const save = useMutation({
    mutationFn: (data: ProfileUpdate) => api.editProfile(data),
    // The server sends back the saved user. Put it in the cache so the whole app updates.
    onSuccess: ({ user }) => {
      queryClient.setQueryData(ME_KEY, user)
      setSaved(true)
    },
  })

  const update = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setSaved(false)
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    save.mutate(fromForm(form))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="First name" name="firstName" required maxLength={50} value={form.firstName} onChange={update} />
        <TextField label="Last name" name="lastName" maxLength={50} value={form.lastName} onChange={update} />
        <TextField label="Age" name="age" type="number" min={18} max={120} value={form.age} onChange={update} />
        <GenderSelect value={form.gender} onChange={update} />
      </div>
      <TextField
        label="Photo URL"
        name="photoUrl"
        type="url"
        value={form.photoUrl}
        onChange={update}
        placeholder="https://…"
        hint="Leave empty to use a fun generated avatar."
      />
      <label htmlFor="about" className="block">
        <span className="mb-1.5 flex justify-between text-sm font-medium text-white/70">
          About <span className="text-white/30">{form.about.length}/500</span>
        </span>
        <textarea
          id="about"
          name="about"
          rows={4}
          maxLength={500}
          value={form.about}
          onChange={update}
          placeholder="What do you love building?"
          className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-white/30 focus:border-brand-400/60 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
        />
      </label>
      <TextField
        label="Skills"
        name="skills"
        value={form.skills}
        onChange={update}
        placeholder="react, node, typescript"
        hint="Separate with commas. Up to 10."
      />
      <FormError message={save.error?.message} />
      <FormSuccess message={saved ? 'Profile saved!' : null} />
      <Button type="submit" loading={save.isPending} className="w-full sm:w-auto">
        Save changes
      </Button>
    </form>
  )
}

function ChangePasswordForm() {
  const [fields, setFields] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [mismatch, setMismatch] = useState(false)

  const change = useMutation({
    mutationFn: () => api.changePassword(fields.currentPassword, fields.newPassword),
    onSuccess: () => setFields({ currentPassword: '', newPassword: '', confirmPassword: '' }),
  })

  const update = (event: ChangeEvent<HTMLInputElement>) => {
    setMismatch(false)
    change.reset()
    setFields({ ...fields, [event.target.name]: event.target.value })
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    // Catch a typo before asking the server.
    if (fields.newPassword !== fields.confirmPassword) {
      setMismatch(true)
      return
    }
    change.mutate()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <TextField label="Current password" name="currentPassword" type="password" autoComplete="current-password" required value={fields.currentPassword} onChange={update} />
      <TextField
        label="New password"
        name="newPassword"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        value={fields.newPassword}
        onChange={update}
        hint="At least 8 characters, with upper and lower case letters, a number and a symbol."
      />
      <TextField label="Confirm new password" name="confirmPassword" type="password" autoComplete="new-password" required value={fields.confirmPassword} onChange={update} />
      <FormError message={mismatch ? "The new passwords don't match" : change.error?.message} />
      <FormSuccess message={change.isSuccess ? 'Password changed!' : null} />
      <Button type="submit" loading={change.isPending} className="w-full sm:w-auto">
        Change password
      </Button>
    </form>
  )
}
