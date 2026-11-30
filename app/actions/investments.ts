'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { Investment } from '@/lib/types'

function parseCurrency(formData: FormData): 'TRY' | 'USD' {
  const c = formData.get('currency')
  if (c !== 'TRY' && c !== 'USD') throw new Error('Invalid currency')
  return c
}

export async function createInvestment(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { error } = await supabase.from('investments').insert({
    work_name: formData.get('work_name') as string,
    quantity: parseFloat(formData.get('quantity') as string),
    currency: parseCurrency(formData),
    date: formData.get('date') as string,
    is_settled: formData.get('is_settled') === 'true',
    notes: formData.get('notes') as string || null,
  })

  if (error) throw new Error(error.message)
  revalidatePath('/dashboard', 'layout')
}

export async function updateInvestment(id: string, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { error } = await supabase.from('investments').update({
    work_name: formData.get('work_name') as string,
    quantity: parseFloat(formData.get('quantity') as string),
    currency: parseCurrency(formData),
    date: formData.get('date') as string,
    is_settled: formData.get('is_settled') === 'true',
    notes: formData.get('notes') as string || null,
  }).eq('id', id)

  if (error) throw new Error(error.message)
  revalidatePath('/dashboard', 'layout')
}

export async function deleteInvestment(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { error } = await supabase.from('investments').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard', 'layout')
}

export async function getInvestments(): Promise<Investment[]> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('investments')
      .select('*')
      .order('date', { ascending: false })

    if (error) {
      console.warn('Error fetching investments:', error.message)
      return []
    }
    return data || []
  } catch (err) {
    console.warn('Network or DB error fetching investments:', err)
    return []
  }
}
