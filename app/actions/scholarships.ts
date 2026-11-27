'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath, refresh } from 'next/cache'
import type { Scholarship } from '@/lib/types'

export async function createScholarship(data: {
  description: string; price: number; currency: string; date: string; is_sold: boolean; notes?: string
}): Promise<{ data: Scholarship | null; error: string | null }> {
  const supabase = await createClient()
  const { data: result, error } = await supabase.rpc('rpc_create_scholarship', {
    p_description: data.description,
    p_price: data.price,
    p_currency: data.currency,
    p_date: data.date,
    p_is_sold: data.is_sold,
    p_notes: data.notes || null,
  })
  if (error) return { data: null, error: error.message }
  revalidatePath('/dashboard', 'layout')
  refresh()
  return { data: result as Scholarship, error: null }
}

export async function updateScholarship(id: string, data: {
  description: string; price: number; currency: string; date: string; is_sold: boolean; notes?: string
}): Promise<{ data: Scholarship | null; error: string | null }> {
  const supabase = await createClient()
  const { data: result, error } = await supabase.rpc('rpc_update_scholarship', {
    p_id: id,
    p_description: data.description,
    p_price: data.price,
    p_currency: data.currency,
    p_date: data.date,
    p_is_sold: data.is_sold,
    p_notes: data.notes || null,
  })
  if (error) return { data: null, error: error.message }
  revalidatePath('/dashboard', 'layout')
  refresh()
  return { data: result as Scholarship, error: null }
}

export async function deleteScholarship(id: string): Promise<{ error: string | null }> {
  const supabase = await createClient()
  const { error } = await supabase.rpc('rpc_delete_scholarship', { p_id: id })
  if (error) return { error: error.message }
  revalidatePath('/dashboard', 'layout')
  refresh()
  return { error: null }
}

export async function getScholarships(): Promise<Scholarship[]> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('scholarships')
      .select('*')
      .order('date', { ascending: false })
    if (error) {
      console.warn('Error fetching scholarships:', error.message)
      return []
    }
    return data || []
  } catch (err) {
    console.warn('Network or DB error fetching scholarships:', err)
    return []
  }
}
