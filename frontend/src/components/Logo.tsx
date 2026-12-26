import { Link } from 'react-router'

export function LogoMark({ className = 'size-9' }: { className?: string }) {
  return <img src="/favicon.svg" alt="" className={`${className} rounded-xl shadow-lg shadow-brand-500/30`} />
}

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 font-extrabold tracking-tight">
      <LogoMark />
      <span className="text-xl">
        dev<span className="text-gradient">tinder</span>
      </span>
    </Link>
  )
}
