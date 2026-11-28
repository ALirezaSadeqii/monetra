import { createClient } from '@/lib/supabase/server'
import { DashboardShell } from '@/components/layout/DashboardShell'

export const dynamic = 'force-dynamic'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  let userEmail = 'مدیر سیستم'
  try {
    const supabase = await createClient()
    const { data } = await supabase.auth.getClaims()
    const email = data?.claims?.email as string | undefined
    if (email) userEmail = email
  } catch {
    // If not authenticated or during dev preview, fallback gracefully
  }

  return (
    <DashboardShell userEmail={userEmail}>
      {children}
    </DashboardShell>
  )
}

