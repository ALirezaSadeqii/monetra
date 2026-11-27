'use client'

import { useState, useRef, useEffect } from 'react'
import { todayJalali, isValidJalali, fromJalali, toJalali } from '@/lib/date'

interface JalaliDateInputProps {
  value: string // Gregorian YYYY-MM-DD
  onChange: (gregorianDate: string) => void
  label?: string
  required?: boolean
  id?: string
}

const PERSIAN_MONTHS = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
]

export function JalaliDateInput({ value, onChange, label, required, id }: JalaliDateInputProps) {
  const [inputVal, setInputVal] = useState(value ? toJalali(value) : todayJalali())
  const [error, setError] = useState('')

  useEffect(() => {
    if (value) setInputVal(toJalali(value))
  }, [value])

  const handleChange = (raw: string) => {
    // Auto-insert slashes
    let v = raw.replace(/[^\d/]/g, '')
    if (v.length === 4 && !v.includes('/')) v = v + '/'
    if (v.length === 7 && v.split('/').length === 2) v = v + '/'
    setInputVal(v)

    if (v.length === 10) {
      if (isValidJalali(v)) {
        setError('')
        onChange(fromJalali(v))
      } else {
        setError('تاریخ نامعتبر است')
      }
    } else {
      setError('')
    }
  }

  return (
    <div>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
          {label}{required && <span style={{ color: 'var(--accent-red)' }}> *</span>}
        </label>
      )}
      <div className="relative">
        <input
          id={id}
          type="text"
          value={inputVal}
          onChange={e => handleChange(e.target.value)}
          placeholder="۱۴۰۳/۰۱/۰۱"
          maxLength={10}
          className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all"
          style={{
            background: 'var(--bg-elevated)',
            border: `1px solid ${error ? 'var(--accent-red)' : 'var(--border)'}`,
            color: 'var(--text-primary)',
            direction: 'ltr',
            textAlign: 'right',
            fontFamily: 'monospace',
          }}
          onFocus={e => { if (!error) e.target.style.borderColor = 'var(--accent-blue)' }}
          onBlur={e => { if (!error) e.target.style.borderColor = 'var(--border)' }}
        />
        <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
          <svg className="w-4 h-4" style={{ color: 'var(--text-muted)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
      </div>
      {error && <p className="text-xs mt-1" style={{ color: 'var(--accent-red)' }}>{error}</p>}
      <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>فرمت: ۱۴۰۳/۰۶/۱۵</p>
    </div>
  )
}
