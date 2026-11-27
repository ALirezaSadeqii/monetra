'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath, refresh } from 'next/cache'
import type { Demand } from '@/lib/types'

export async function createDemand(data: {
  description: string; price: number; currency: string; date: string; is_settled: boolean; notes?: string
}): Promise<{ data: Demand | null; error: string | null }> {
  const supabase = await createClient()
  const { data: result, error } = await supabase.rpc('rpc_create_demand', {
    p_description: data.description,
    p_price: data.price,
    p_currency: data.currency,
    p_date: data.date,
    p_is_settled: data.is_settled,
    p_notes: data.notes || null,
  })
  if (error) return { data: null, error: error.message }
  revalidatePath('/dashboard', 'layout')
  refresh()
  return { data: result as Demand, error: null }
}

export async function updateDemand(id: string, data: {
  description: string; price: number; currency: string; date: string; is_settled: boolean; notes?: string
}): Promise<{ data: Demand | null; error: string | null }> {
  const supabase = await createClient()
  const { data: result, error } = await supabase.rpc('rpc_update_demand', {
    p_id: id,
    p_description: data.description,
    p_price: data.price,
    p_currency: data.currency,
    p_date: data.date,
    p_is_settled: data.is_settled,
    p_notes: data.notes || null,
  })
  if (error) return { data: null, error: error.message }
  revalidatePath('/dashboard', 'layout')
  refresh()
  return { data: result as Demand, error: null }
}

export async function deleteDemand(id: string): Promise<{ error: string | null }> {
  const supabase = await createClient()
  const { error } = await supabase.rpc('rpc_delete_demand', { p_id: id })
  if (error) return { error: error.message }
  revalidatePath('/dashboard', 'layout')
  refresh()
  return { error: null }
}

export async function getDemands(): Promise<Demand[]> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('demands')
      .select('*')
      .order('date', { ascending: false })
    if (error) {
      console.warn('Error fetching demands:', error.message)
      return []
    }
    return data || []
  } catch (err) {
    console.warn('Network or DB error fetching demands:', err)
    return []
  }
}
