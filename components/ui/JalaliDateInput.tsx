'use client'

import { useState, useEffect, useRef } from 'react'
import { formatDateDisplay, parseDateInput, todayGregorian } from '@/lib/date'

interface DateInputProps {
  value: string // Gregorian YYYY-MM-DD
  onChange: (gregorianDate: string) => void
  label?: string
  required?: boolean
  id?: string
}

export function DateInput({ value, onChange, label, required, id }: DateInputProps) {
  const [textVal, setTextVal] = useState(value ? formatDateDisplay(value) : formatDateDisplay(todayGregorian()))
  const [error, setError] = useState('')
  const datePickerRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (value) {
      setTextVal(formatDateDisplay(value))
      setError('')
    }
  }, [value])

  const handleTextChange = (raw: string) => {
    setTextVal(raw)
    const parsed = parseDateInput(raw)
    if (parsed) {
      setError('')
      onChange(parsed)
    } else if (raw.trim().length >= 8) {
      setError('فرمت معتبر: روز/ماه/سال (مثال: 19/11/2026 یا 19,11,2026)')
    } else {
      setError('')
    }
  }

  const handlePickerChange = (pickerVal: string) => {
    if (pickerVal) {
      onChange(pickerVal)
      setTextVal(formatDateDisplay(pickerVal))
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
      <div className="relative flex items-center">
        <input
          id={id}
          type="text"
          value={textVal}
          onChange={e => handleTextChange(e.target.value)}
          placeholder="19/11/2026"
          className="w-full rounded-xl px-4 py-3 pl-12 text-sm outline-none transition-all"
          style={{
            background: 'var(--bg-elevated)',
            border: `1px solid ${error ? 'var(--accent-red)' : 'var(--border)'}`,
            color: 'var(--text-primary)',
            direction: 'ltr',
            textAlign: 'left',
            fontFamily: 'monospace',
          }}
          onFocus={e => { if (!error) e.target.style.borderColor = 'var(--accent-blue)' }}
          onBlur={e => { if (!error) e.target.style.borderColor = 'var(--border)' }}
        />

        {/* Hidden native HTML5 date picker overlay / button */}
        <div className="absolute left-3 flex items-center">
          <input
            ref={datePickerRef}
            type="date"
            value={value || todayGregorian()}
            onChange={e => handlePickerChange(e.target.value)}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
          />
          <button
            type="button"
            onClick={() => {
              if (datePickerRef.current) {
                try {
                  datePickerRef.current.showPicker()
                } catch {
                  datePickerRef.current.focus()
                }
              }
            }}
            className="p-1 rounded-lg transition-colors hover:text-white"
            style={{ color: 'var(--text-muted)' }}
            title="انتخاب از تقویم میلادی"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </button>
        </div>
      </div>
      {error && <p className="text-xs mt-1" style={{ color: 'var(--accent-red)' }}>{error}</p>}
      <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>تقویم میلادی (مثال: 19/11/2026 یا 19,11,2026)</p>
    </div>
  )
}

export const JalaliDateInput = DateInput
