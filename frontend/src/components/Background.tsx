// Soft coloured blobs that drift behind every page. Pure CSS, so it costs almost nothing.
export function Background() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-40 -left-32 size-[28rem] animate-blob rounded-full bg-brand-600/30 blur-3xl" />
      <div className="absolute top-1/3 -right-40 size-[32rem] animate-blob rounded-full bg-violet-600/25 blur-3xl [animation-delay:-6s]" />
      <div className="absolute -bottom-48 left-1/4 size-[30rem] animate-blob rounded-full bg-orange-500/20 blur-3xl [animation-delay:-12s]" />
      {/* A faint dot grid on top, for texture. */}
      <div className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.06)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]" />
    </div>
  )
}
