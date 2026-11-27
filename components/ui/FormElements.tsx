interface FormFieldProps {
  label: string
  required?: boolean
  error?: string
  children: React.ReactNode
  id?: string
}

export function FormField({ label, required, error, children, id }: FormFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
        {label}{required && <span style={{ color: 'var(--accent-red)' }}> *</span>}
      </label>
      {children}
      {error && <p className="text-xs mt-1" style={{ color: 'var(--accent-red)' }}>{error}</p>}
    </div>
  )
}

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean
}

export function Input({ hasError, className = '', ...props }: InputProps) {
  return (
    <input
      {...props}
      className={`w-full rounded-xl px-4 py-3 text-sm outline-none transition-all ${className}`}
      style={{
        background: 'var(--bg-elevated)',
        border: `1px solid ${hasError ? 'var(--accent-red)' : 'var(--border)'}`,
        color: 'var(--text-primary)',
        ...(props.style || {}),
      }}
      onFocus={e => {
        if (!hasError) e.target.style.borderColor = 'var(--accent-blue)'
        props.onFocus?.(e)
      }}
      onBlur={e => {
        if (!hasError) e.target.style.borderColor = 'var(--border)'
        props.onBlur?.(e)
      }}
    />
  )
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean
}

export function Textarea({ hasError, className = '', ...props }: TextareaProps) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-xl px-4 py-3 text-sm outline-none transition-all resize-none ${className}`}
      style={{
        background: 'var(--bg-elevated)',
        border: `1px solid ${hasError ? 'var(--accent-red)' : 'var(--border)'}`,
        color: 'var(--text-primary)',
        ...(props.style || {}),
      }}
      onFocus={e => {
        if (!hasError) e.target.style.borderColor = 'var(--accent-blue)'
        props.onFocus?.(e)
      }}
      onBlur={e => {
        if (!hasError) e.target.style.borderColor = 'var(--border)'
        props.onBlur?.(e)
      }}
    />
  )
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean
}

export function Select({ hasError, className = '', children, ...props }: SelectProps) {
  return (
    <select
      {...props}
      className={`w-full rounded-xl px-4 py-3 text-sm outline-none transition-all ${className}`}
      style={{
        background: 'var(--bg-elevated)',
        border: `1px solid ${hasError ? 'var(--accent-red)' : 'var(--border)'}`,
        color: 'var(--text-primary)',
        ...(props.style || {}),
      }}
      onFocus={e => {
        if (!hasError) e.target.style.borderColor = 'var(--accent-blue)'
        props.onFocus?.(e)
      }}
      onBlur={e => {
        if (!hasError) e.target.style.borderColor = 'var(--border)'
        props.onBlur?.(e)
      }}
    >
      {children}
    </select>
  )
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  isLoading?: boolean
}

export function Button({ variant = 'primary', size = 'md', isLoading, children, className = '', ...props }: ButtonProps) {
  const variantStyles: Record<string, React.CSSProperties> = {
    primary: { background: 'var(--accent-blue)', color: '#fff' },
    secondary: { background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border)' },
    danger: { background: 'var(--accent-red)', color: '#fff' },
    ghost: { background: 'transparent', color: 'var(--text-secondary)' },
  }

  const sizeClasses = {
    sm: 'px-3 py-2 text-xs',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-5 py-3 text-base',
  }

  return (
    <button
      {...props}
      disabled={props.disabled || isLoading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all disabled:opacity-60 disabled:cursor-not-allowed ${sizeClasses[size]} ${className}`}
      style={{ ...variantStyles[variant], ...(props.style || {}) }}
    >
      {isLoading && (
        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      )}
      {children}
    </button>
  )
}
