export default function Loading() {
  return (
    <div className="space-y-4 animate-pulse" aria-busy>
      <div className="h-7 w-48 rounded-lg" style={{ background: 'var(--bg-elevated)' }} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-32 rounded-2xl" style={{ background: 'var(--bg-card)' }} />
        <div className="h-32 rounded-2xl" style={{ background: 'var(--bg-card)' }} />
      </div>
      <div className="h-72 rounded-2xl" style={{ background: 'var(--bg-card)' }} />
    </div>
  )
}
