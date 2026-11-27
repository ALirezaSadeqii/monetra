'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath, refresh } from 'next/cache'
import type { Transaction, FinancialSummary } from '@/lib/types'

export async function createManualTransaction(data: {
  description: string; amount: number; currency: string; type: string; date: string
}): Promise<{ data: Transaction | null; error: string | null }> {
  const supabase = await createClient()
  const { data: result, error } = await supabase.rpc('rpc_create_manual_transaction', {
    p_description: data.description,
    p_amount: data.amount,
    p_currency: data.currency,
    p_type: data.type,
    p_date: data.date,
  })
  if (error) return { data: null, error: error.message }
  revalidatePath('/dashboard', 'layout')
  refresh()
  return { data: result as Transaction, error: null }
}

export async function updateManualTransaction(id: string, data: {
  description: string; amount: number; currency: string; type: string; date: string
}): Promise<{ data: Transaction | null; error: string | null }> {
  const supabase = await createClient()
  const { data: result, error } = await supabase.rpc('rpc_update_manual_transaction', {
    p_id: id,
    p_description: data.description,
    p_amount: data.amount,
    p_currency: data.currency,
    p_type: data.type,
    p_date: data.date,
  })
  if (error) return { data: null, error: error.message }
  revalidatePath('/dashboard', 'layout')
  refresh()
  return { data: result as Transaction, error: null }
}

export async function deleteManualTransaction(id: string): Promise<{ error: string | null }> {
  const supabase = await createClient()
  const { error } = await supabase.rpc('rpc_delete_manual_transaction', { p_id: id })
  if (error) return { error: error.message }
  revalidatePath('/dashboard', 'layout')
  refresh()
  return { error: null }
}

export async function getTransactions(filters?: {
  currency?: string; type?: string; search?: string; dateFrom?: string; dateTo?: string
}): Promise<Transaction[]> {
  try {
    const supabase = await createClient()
    let query = supabase.from('transactions').select('*')

    if (filters?.currency) query = query.eq('currency', filters.currency)
    if (filters?.type) query = query.eq('type', filters.type)
    if (filters?.dateFrom) query = query.gte('transaction_date', filters.dateFrom)
    if (filters?.dateTo) query = query.lte('transaction_date', filters.dateTo)
    if (filters?.search) query = query.ilike('description', `%${filters.search}%`)

    query = query.order('transaction_date', { ascending: false })

    const { data, error } = await query
    if (error) {
      console.warn('Error fetching transactions:', error.message)
      return []
    }
    return data || []
  } catch (err) {
    console.warn('Network or DB error fetching transactions:', err)
    return []
  }
}

export async function getFinancialSummary(): Promise<FinancialSummary[]> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.rpc('rpc_get_financial_summary')
    if (error) {
      console.warn('Error fetching financial summary:', error.message)
      return [
        { currency: 'USD', total_income: 0, total_expense: 0, balance: 0 },
        { currency: 'TRY', total_income: 0, total_expense: 0, balance: 0 },
      ]
    }
    return (data || []) as FinancialSummary[]
  } catch (err) {
    console.warn('Network or DB error fetching financial summary:', err)
    return [
      { currency: 'USD', total_income: 0, total_expense: 0, balance: 0 },
      { currency: 'TRY', total_income: 0, total_expense: 0, balance: 0 },
    ]
  }
}

export async function getMonthlyStats(months: number = 6): Promise<{
  month: string; try_income: number; try_expense: number; usd_income: number; usd_expense: number
}[]> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('transactions')
      .select('amount, currency, type, transaction_date')
      .gte('transaction_date', new Date(new Date().setMonth(new Date().getMonth() - months)).toISOString().split('T')[0])
      .order('transaction_date', { ascending: true })

    if (error) {
      console.warn('Error fetching monthly stats:', error.message)
      return []
    }

    const monthlyMap = new Map<string, { try_income: number; try_expense: number; usd_income: number; usd_expense: number }>()

    for (const row of data || []) {
      const date = new Date(row.transaction_date)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      if (!monthlyMap.has(monthKey)) {
        monthlyMap.set(monthKey, { try_income: 0, try_expense: 0, usd_income: 0, usd_expense: 0 })
      }
      const entry = monthlyMap.get(monthKey)!
      const amount = Number(row.amount)
      if (row.currency === 'TRY' && row.type === 'income') entry.try_income += amount
      else if (row.currency === 'TRY' && row.type === 'expense') entry.try_expense += amount
      else if (row.currency === 'USD' && row.type === 'income') entry.usd_income += amount
      else if (row.currency === 'USD' && row.type === 'expense') entry.usd_expense += amount
    }

    return Array.from(monthlyMap.entries()).map(([month, stats]) => ({ month, ...stats }))
  } catch (err) {
    console.warn('Network or DB error fetching monthly stats:', err)
    return []
  }
}
