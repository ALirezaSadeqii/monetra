interface LoadingSkeletonProps {
  rows?: number
  className?: string
}

export function TableSkeleton({ rows = 5 }: LoadingSkeletonProps) {
  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
      <div className="p-4" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="h-5 w-32 rounded-lg animate-pulse" style={{ background: 'var(--bg-elevated)' }} />
      </div>
      <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 p-4">
            <div className="h-4 flex-1 rounded animate-pulse" style={{ background: 'var(--bg-elevated)' }} />
            <div className="h-4 w-24 rounded animate-pulse" style={{ background: 'var(--bg-elevated)' }} />
            <div className="h-4 w-20 rounded animate-pulse" style={{ background: 'var(--bg-elevated)' }} />
            <div className="h-6 w-16 rounded-lg animate-pulse" style={{ background: 'var(--bg-elevated)' }} />
          </div>
        ))}
      </div>
    </div>
  )
}

export function CardSkeleton() {
  return (
    <div className="rounded-2xl p-5 animate-pulse" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
      <div className="h-4 w-20 rounded mb-3" style={{ background: 'var(--bg-elevated)' }} />
      <div className="h-8 w-32 rounded mb-2" style={{ background: 'var(--bg-elevated)' }} />
      <div className="h-3 w-16 rounded" style={{ background: 'var(--bg-elevated)' }} />
    </div>
  )
}

export function EmptyState({ message = 'داده‌ای یافت نشد', icon }: { message?: string; icon?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
        style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)' }}>
        {icon || (
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
        )}
      </div>
      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{message}</p>
    </div>
  )
}
