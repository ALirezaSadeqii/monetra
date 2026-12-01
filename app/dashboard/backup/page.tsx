import { getBackupInfo } from '@/app/actions/backup'
import { BackupClient } from '@/components/modules/BackupClient'

export const dynamic = 'force-dynamic'

export default async function BackupPage() {
  const info = await getBackupInfo()

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>پشتیبان‌گیری</h2>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          گرفتن نسخه پشتیبان دستی از تمام اطلاعات و بازیابی آن
        </p>
      </div>
      <BackupClient info={info} />
    </div>
  )
}
