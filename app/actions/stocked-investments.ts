'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath, refresh } from 'next/cache'
import type { StockedInvestment } from '@/lib/types'

export async function createStockedInvestment(data: {
  job_name: string; price: number; currency: string; date: string; is_released: boolean; notes?: string
}): Promise<{ data: StockedInvestment | null; error: string | null }> {
  const supabase = await createClient()
  const { data: result, error } = await supabase.rpc('rpc_create_stocked_investment', {
    p_job_name: data.job_name,
    p_price: data.price,
    p_currency: data.currency,
    p_date: data.date,
    p_is_released: data.is_released,
    p_notes: data.notes || null,
  })
  if (error) return { data: null, error: error.message }
  revalidatePath('/dashboard', 'layout')
  refresh()
  return { data: result as StockedInvestment, error: null }
}

export async function updateStockedInvestment(id: string, data: {
  job_name: string; price: number; currency: string; date: string; is_released: boolean; notes?: string
}): Promise<{ data: StockedInvestment | null; error: string | null }> {
  const supabase = await createClient()
  const { data: result, error } = await supabase.rpc('rpc_update_stocked_investment', {
    p_id: id,
    p_job_name: data.job_name,
    p_price: data.price,
    p_currency: data.currency,
    p_date: data.date,
    p_is_released: data.is_released,
    p_notes: data.notes || null,
  })
  if (error) return { data: null, error: error.message }
  revalidatePath('/dashboard', 'layout')
  refresh()
  return { data: result as StockedInvestment, error: null }
}

export async function deleteStockedInvestment(id: string): Promise<{ error: string | null }> {
  const supabase = await createClient()
  const { error } = await supabase.rpc('rpc_delete_stocked_investment', { p_id: id })
  if (error) return { error: error.message }
  revalidatePath('/dashboard', 'layout')
  refresh()
  return { error: null }
}

export async function getStockedInvestments(): Promise<StockedInvestment[]> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('stocked_investments')
      .select('*')
      .order('date', { ascending: false })
    if (error) {
      console.warn('Error fetching stocked investments:', error.message)
      return []
    }
    return data || []
  } catch (err) {
    console.warn('Network or DB error fetching stocked investments:', err)
    return []
  }
}
