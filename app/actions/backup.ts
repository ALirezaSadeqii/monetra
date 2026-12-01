'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export type BackupCounts = {
  investments: number
  stocked_investments: number
  demands: number
  scholarships: number
  withdrawals: number
  transactions: number
}

export type BackupInfo = { created_at: string; counts: BackupCounts } | null

export async function getBackupInfo(): Promise<BackupInfo> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.rpc('rpc_get_backup_info')
    if (error) {
      console.warn('Error fetching backup info:', error.message)
      return null
    }
    return (data as BackupInfo) ?? null
  } catch (err) {
    console.warn('Network or DB error fetching backup info:', err)
    return null
  }
}

export async function takeBackup(): Promise<{
  data: { created_at: string; counts: BackupCounts; data: unknown } | null
  error: string | null
}> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('rpc_take_backup')
  if (error) return { data: null, error: error.message }
  revalidatePath('/dashboard/backup')
  return { data, error: null }
}

export async function restoreBackup(): Promise<{ counts: BackupCounts | null; error: string | null }> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('rpc_restore_backup')
  if (error) return { counts: null, error: error.message }
  revalidatePath('/dashboard', 'layout')
  return { counts: (data as { counts: BackupCounts }).counts, error: null }
}
