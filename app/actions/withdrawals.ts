'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath, refresh } from 'next/cache'
import type { Withdrawal } from '@/lib/types'

export async function createWithdrawal(data: {
  name: string; reason: string; price: number; currency: string; date: string
}): Promise<{ data: Withdrawal | null; error: string | null }> {
  const supabase = await createClient()
  const { data: result, error } = await supabase.rpc('rpc_create_withdrawal', {
    p_name: data.name,
    p_reason: data.reason,
    p_price: data.price,
    p_currency: data.currency,
    p_date: data.date,
  })
  if (error) return { data: null, error: error.message }
  revalidatePath('/dashboard', 'layout')
  refresh()
  return { data: result as Withdrawal, error: null }
}

export async function updateWithdrawal(id: string, data: {
  name: string; reason: string; price: number; currency: string; date: string
}): Promise<{ data: Withdrawal | null; error: string | null }> {
  const supabase = await createClient()
  const { data: result, error } = await supabase.rpc('rpc_update_withdrawal', {
    p_id: id,
    p_name: data.name,
    p_reason: data.reason,
    p_price: data.price,
    p_currency: data.currency,
    p_date: data.date,
  })
  if (error) return { data: null, error: error.message }
  revalidatePath('/dashboard', 'layout')
  refresh()
  return { data: result as Withdrawal, error: null }
}

export async function deleteWithdrawal(id: string): Promise<{ error: string | null }> {
  const supabase = await createClient()
  const { error } = await supabase.rpc('rpc_delete_withdrawal', { p_id: id })
  if (error) return { error: error.message }
  revalidatePath('/dashboard', 'layout')
  refresh()
  return { error: null }
}

export async function getWithdrawals(): Promise<Withdrawal[]> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('withdrawals')
      .select('*')
      .order('date', { ascending: false })
    if (error) {
      console.warn('Error fetching withdrawals:', error.message)
      return []
    }
    return data || []
  } catch (err) {
    console.warn('Network or DB error fetching withdrawals:', err)
    return []
  }
}
