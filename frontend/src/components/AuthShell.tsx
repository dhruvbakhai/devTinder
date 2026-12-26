import { Heart, X } from 'lucide-react'
import { motion } from 'motion/react'
import type { CSSProperties, ReactNode } from 'react'
import { fallbackAvatar } from '../lib/format'
import { Logo } from './Logo'

// Sample profiles for the hero picture. Not real users.
const heroCards = [
  { seed: 'ada', name: 'Ada, 27', role: 'Rust · WebAssembly', tilt: '-8deg', className: 'left-4 top-10', delay: '0s' },
  { seed: 'linus', name: 'Linus, 31', role: 'Go · Kubernetes', tilt: '6deg', className: 'right-2 top-40', delay: '-2s' },
  { seed: 'grace', name: 'Grace, 24', role: 'React · TypeScript', tilt: '-3deg', className: 'left-16 bottom-8', delay: '-4s' },
]

// The two-column frame of the login and signup pages.
// Left: an animated picture (big screens only). Right: the form.
export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden border-r border-white/5 lg:block">
        <div className="absolute inset-0 bg-linear-to-br from-brand-600/20 via-transparent to-violet-600/20" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Logo />

          <div className="relative mx-auto h-[26rem] w-full max-w-md">
            {heroCards.map((card) => (
              <div
                key={card.seed}
                className={`glass absolute w-56 animate-float rounded-3xl p-3 shadow-2xl shadow-black/40 ${card.className}`}
                style={{ '--tilt': card.tilt, animationDelay: card.delay } as CSSProperties}
              >
                <img src={fallbackAvatar(card.seed)} alt="" className="aspect-square w-full rounded-2xl" />
                <div className="mt-3 flex items-center justify-between px-1">
                  <div>
                    <p className="font-bold">{card.name}</p>
                    <p className="text-xs text-white/50">{card.role}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <span className="grid size-8 place-items-center rounded-full bg-white/10"><X className="size-4" /></span>
                    <span className="grid size-8 place-items-center rounded-full bg-brand-500"><Heart className="size-4 fill-white" /></span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div>
            <h2 className="text-4xl leading-tight font-extrabold tracking-tight">
              Find your next <span className="text-gradient">pair programmer</span>.
            </h2>
            <p className="mt-3 max-w-md text-white/60">
              Swipe through developers, match on skills, and build something great together.
            </p>
          </div>
        </div>
      </aside>

      <main className="flex items-center justify-center px-5 py-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="w-full max-w-md"
        >
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
          <p className="mt-2 mb-8 text-white/50">{subtitle}</p>
          {children}
        </motion.div>
      </main>
    </div>
  )
}
