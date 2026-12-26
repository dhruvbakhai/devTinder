import { AlertTriangle, ChevronDown, LoaderCircle, RotateCw, type LucideIcon } from 'lucide-react'
import { motion } from 'motion/react'
import type { ButtonHTMLAttributes, ChangeEventHandler, InputHTMLAttributes, ReactNode } from 'react'

// Small building blocks that every page shares, so they all look and behave the same.

const buttonStyles = {
  primary:
    'bg-linear-to-r from-brand-500 to-orange-400 text-white shadow-lg shadow-brand-500/25 hover:shadow-brand-500/40 hover:brightness-110',
  secondary: 'glass text-white hover:bg-white/10',
  danger: 'bg-red-500/10 text-red-300 ring-1 ring-red-500/30 hover:bg-red-500/20',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof buttonStyles
  loading?: boolean
}

export function Button({ variant = 'primary', loading = false, className = '', children, disabled, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 ${buttonStyles[variant]} ${className}`}
    >
      {loading && <LoaderCircle className="size-4 animate-spin" />}
      {children}
    </button>
  )
}

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  hint?: string
}

export function TextField({ label, hint, id, className = '', ...props }: TextFieldProps) {
  const inputId = id ?? props.name
  return (
    <label htmlFor={inputId} className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-medium text-white/70">{label}</span>
      <input
        id={inputId}
        {...props}
        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-white/30 transition focus:border-brand-400/60 focus:bg-white/[0.07] focus:outline-none focus:ring-4 focus:ring-brand-500/15"
      />
      {hint && <span className="mt-1 block text-xs text-white/40">{hint}</span>}
    </label>
  )
}

// A red box for a failed form submit. role="alert" makes screen readers read it out.
export function FormError({ message }: { message?: string | null }) {
  if (!message) return null
  return (
    <motion.p
      role="alert"
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
    >
      {message}
    </motion.p>
  )
}

export function FormSuccess({ message }: { message?: string | null }) {
  if (!message) return null
  return (
    <motion.p
      role="status"
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
    >
      {message}
    </motion.p>
  )
}

// The title at the top of each page.
export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1 text-white/50">{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}

// Shown when a list has nothing in it yet.
export function EmptyState({
  icon: Icon,
  title,
  text,
  action,
}: {
  icon: LucideIcon
  title: string
  text: string
  action?: ReactNode
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass mx-auto flex max-w-md flex-col items-center rounded-3xl px-6 py-12 text-center"
    >
      <div className="relative mb-5">
        <div className="absolute inset-0 animate-ping rounded-full bg-brand-500/20 [animation-duration:2.5s]" />
        <div className="relative grid size-20 place-items-center rounded-full bg-linear-to-br from-brand-500/20 to-orange-400/20 ring-1 ring-white/10">
          <Icon className="size-9 text-brand-400" />
        </div>
      </div>
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-2 text-white/50">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </motion.div>
  )
}

// Shown when loading fails. Lets the user try again.
export function ErrorState({ error, onRetry }: { error: Error; onRetry?: () => void }) {
  return (
    <div role="alert" className="glass mx-auto flex max-w-md flex-col items-center rounded-3xl px-6 py-12 text-center">
      <div className="mb-4 grid size-16 place-items-center rounded-full bg-red-500/10 ring-1 ring-red-500/30">
        <AlertTriangle className="size-8 text-red-300" />
      </div>
      <h2 className="text-lg font-bold">Something went wrong</h2>
      <p className="mt-1 text-white/50">{error.message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry} className="mt-6">
          <RotateCw className="size-4" /> Try again
        </Button>
      )}
    </div>
  )
}

export function FullPageSpinner() {
  return (
    <div className="grid min-h-dvh place-items-center" role="status" aria-label="Loading">
      <div className="relative size-14">
        <div className="absolute inset-0 animate-ping rounded-2xl bg-brand-500/30" />
        <img src="/favicon.svg" alt="" className="relative size-14 rounded-2xl" />
      </div>
    </div>
  )
}

// Grey boxes in the shape of a list of people, while the list loads.
export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3" role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="glass flex items-center gap-4 rounded-2xl p-4">
          <div className="skeleton size-14 shrink-0 rounded-2xl" />
          <div className="flex-1 space-y-2">
            <div className="skeleton h-4 w-1/3" />
            <div className="skeleton h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  )
}

// Fades and lifts each page in when it opens.
export function Page({ children }: { children: ReactNode }) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="mx-auto w-full max-w-5xl px-4 pt-6 pb-28 sm:px-6 md:pb-12"
    >
      {children}
    </motion.main>
  )
}

export function SkillChips({ skills, max }: { skills?: string[]; max?: number }) {
  if (!skills?.length) return null
  const shown = max ? skills.slice(0, max) : skills
  return (
    <ul className="flex flex-wrap gap-1.5">
      {shown.map((skill) => (
        <li key={skill} className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-white/80 ring-1 ring-white/10">
          {skill}
        </li>
      ))}
      {max && skills.length > max && (
        <li className="rounded-full px-2 py-1 text-xs text-white/50">+{skills.length - max}</li>
      )}
    </ul>
  )
}

export function GenderSelect({ value, onChange }: { value: string; onChange: ChangeEventHandler<HTMLSelectElement> }) {
  return (
    <label htmlFor="gender" className="block">
      <span className="mb-1.5 block text-sm font-medium text-white/70">Gender</span>
      {/* appearance-none hides the browser's own arrow, which ignores padding. We draw ours instead. */}
      <span className="relative block">
        <select
          id="gender"
          name="gender"
          value={value}
          onChange={onChange}
          className="w-full appearance-none rounded-xl border border-white/10 bg-white/5 py-3 pr-11 pl-4 text-white transition focus:border-brand-400/60 focus:outline-none focus:ring-4 focus:ring-brand-500/15 [&>option]:bg-ink-900"
        >
          <option value="">Prefer not to say</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-white/50" />
      </span>
    </label>
  )
}
