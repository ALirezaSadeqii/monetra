interface BadgeProps {
  variant: 'success' | 'danger' | 'warning' | 'blue' | 'neutral'
  children: React.ReactNode
  className?: string
}

export function Badge({ variant, children, className = '' }: BadgeProps) {
  const styles: Record<string, React.CSSProperties> = {
    success: {
      background: 'color-mix(in srgb, #10b981 15%, transparent)',
      color: '#10b981',
      border: '1px solid color-mix(in srgb, #10b981 30%, transparent)',
    },
    danger: {
      background: 'color-mix(in srgb, #ef4444 15%, transparent)',
      color: '#ef4444',
      border: '1px solid color-mix(in srgb, #ef4444 30%, transparent)',
    },
    warning: {
      background: 'color-mix(in srgb, #f59e0b 15%, transparent)',
      color: '#f59e0b',
      border: '1px solid color-mix(in srgb, #f59e0b 30%, transparent)',
    },
    blue: {
      background: 'color-mix(in srgb, #3b82f6 15%, transparent)',
      color: '#3b82f6',
      border: '1px solid color-mix(in srgb, #3b82f6 30%, transparent)',
    },
    neutral: {
      background: 'color-mix(in srgb, #8fa3cc 15%, transparent)',
      color: '#8fa3cc',
      border: '1px solid color-mix(in srgb, #8fa3cc 30%, transparent)',
    },
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-medium ${className}`}
      style={styles[variant]}
    >
      {children}
    </span>
  )
}
