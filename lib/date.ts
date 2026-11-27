import * as jalaali from 'jalaali-js'

/**
 * Convert Gregorian date string (YYYY-MM-DD) to Jalali display string
 */
export function toJalali(dateStr: string): string {
  if (!dateStr) return ''
  const [year, month, day] = dateStr.split('-').map(Number)
  const { jy, jm, jd } = jalaali.toJalaali(year, month, day)
  return `${jy}/${String(jm).padStart(2, '0')}/${String(jd).padStart(2, '0')}`
}

/**
 * Convert Jalali date string (YYYY/MM/DD) to Gregorian (YYYY-MM-DD)
 */
export function fromJalali(jalaliStr: string): string {
  if (!jalaliStr) return ''
  const [jy, jm, jd] = jalaliStr.split('/').map(Number)
  const { gy, gm, gd } = jalaali.toGregorian(jy, jm, jd)
  return `${gy}-${String(gm).padStart(2, '0')}-${String(gd).padStart(2, '0')}`
}

/**
 * Get today as Gregorian YYYY-MM-DD
 */
export function todayGregorian(): string {
  return new Date().toISOString().split('T')[0]
}

/**
 * Get today as Jalali YYYY/MM/DD
 */
export function todayJalali(): string {
  return toJalali(todayGregorian())
}

/**
 * Format date for display: Jalali with Persian month name
 */
export function formatJalaliDisplay(dateStr: string): string {
  if (!dateStr) return ''
  const persianMonths = [
    'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
    'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
  ]
  const [year, month, day] = dateStr.split('-').map(Number)
  const { jy, jm, jd } = jalaali.toJalaali(year, month, day)
  return `${jd} ${persianMonths[jm - 1]} ${jy}`
}

/**
 * Validate Jalali date string
 */
export function isValidJalali(jalaliStr: string): boolean {
  if (!jalaliStr || !/^\d{4}\/\d{2}\/\d{2}$/.test(jalaliStr)) return false
  const [jy, jm, jd] = jalaliStr.split('/').map(Number)
  return jalaali.isValidJalaaliDate(jy, jm, jd)
}
