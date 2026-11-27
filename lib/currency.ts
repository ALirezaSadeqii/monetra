import type { Currency } from './types'

/**
 * Format a number as Persian currency
 */
export function formatCurrency(amount: number, currency: Currency): string {
  const formatted = new Intl.NumberFormat('fa-IR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount))

  const symbol = currency === 'TRY' ? '₺' : '$'
  return `${symbol}${formatted}`
}

/**
 * Format amount with sign (+ for income, - for expense)
 */
export function formatCurrencyWithSign(amount: number, currency: Currency, type: 'income' | 'expense'): string {
  const formatted = formatCurrency(amount, currency)
  return type === 'income' ? `+${formatted}` : `-${formatted}`
}

/**
 * Get currency label in Persian
 */
export function getCurrencyLabel(currency: Currency): string {
  return currency === 'TRY' ? 'لیر ترکیه (₺)' : 'دلار آمریکا ($)'
}

/**
 * Get currency symbol
 */
export function getCurrencySymbol(currency: Currency): string {
  return currency === 'TRY' ? '₺' : '$'
}
