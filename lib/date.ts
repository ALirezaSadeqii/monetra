import * as jalaali from 'jalaali-js'

/**
 * Get today as Gregorian YYYY-MM-DD
 */
export function todayGregorian(): string {
  const d = new Date()
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Format Gregorian date string (YYYY-MM-DD) for display as DD/MM/YYYY (e.g. 19/11/2026)
 */
export function formatDateDisplay(dateStr: string): string {
  if (!dateStr) return ''
  const clean = dateStr.split('T')[0]
  const parts = clean.split('-')
  if (parts.length === 3) {
    const [year, month, day] = parts
    return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`
  }
  return dateStr
}

/**
 * Alias for formatDateDisplay - displays Christian calendar date (DD/MM/YYYY)
 */
export const formatJalaliDisplay = formatDateDisplay

/**
 * Parse any user input date (e.g. "19,11,2026", "19/11/2026", "19-11-2026", "2026-11-19") to YYYY-MM-DD
 */
export function parseDateInput(raw: string): string | null {
  if (!raw) return null
  const cleaned = raw.trim()

  // YYYY-MM-DD
  if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(cleaned)) {
    const [y, m, d] = cleaned.split('-').map(Number)
    if (isValidDate(y, m, d)) {
      return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    }
  }

  // DD,MM,YYYY or DD/MM/YYYY or DD.MM.YYYY or DD-MM-YYYY
  const parts = cleaned.split(/[/,.\s-]+/).filter(Boolean).map(Number)
  if (parts.length === 3) {
    let [d, m, y] = parts
    // If year is first: YYYY, MM, DD
    if (d > 1000) {
      const temp = d
      d = y
      y = temp
    }
    if (y < 100) {
      y += 2000
    }
    if (isValidDate(y, m, d)) {
      return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    }
  }

  return null
}

function isValidDate(year: number, month: number, day: number): boolean {
  if (year < 1900 || year > 2100) return false
  if (month < 1 || month > 12) return false
  if (day < 1 || day > 31) return false
  const date = new Date(year, month - 1, day)
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  )
}

/**
 * Convert Gregorian date string (YYYY-MM-DD) to Jalali display string (Legacy helper)
 */
export function toJalali(dateStr: string): string {
  if (!dateStr) return ''
  const [year, month, day] = dateStr.split('-').map(Number)
  const { jy, jm, jd } = jalaali.toJalaali(year, month, day)
  return `${jy}/${String(jm).padStart(2, '0')}/${String(jd).padStart(2, '0')}`
}

/**
 * Convert Jalali date string (YYYY/MM/DD) to Gregorian (YYYY-MM-DD) (Legacy helper)
 */
export function fromJalali(jalaliStr: string): string {
  if (!jalaliStr) return ''
  const [jy, jm, jd] = jalaliStr.split('/').map(Number)
  const { gy, gm, gd } = jalaali.toGregorian(jy, jm, jd)
  return `${gy}-${String(gm).padStart(2, '0')}-${String(gd).padStart(2, '0')}`
}

/**
 * Get today as Jalali YYYY/MM/DD (Legacy helper)
 */
export function todayJalali(): string {
  return toJalali(todayGregorian())
}

/**
 * Validate Jalali date string (Legacy helper)
 */
export function isValidJalali(jalaliStr: string): boolean {
  if (!jalaliStr || !/^\d{4}\/\d{2}\/\d{2}$/.test(jalaliStr)) return false
  const [jy, jm, jd] = jalaliStr.split('/').map(Number)
  return jalaali.isValidJalaaliDate(jy, jm, jd)
}
