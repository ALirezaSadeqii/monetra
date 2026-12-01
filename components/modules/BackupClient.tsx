'use client'

import { useState, useTransition } from 'react'
import toast from 'react-hot-toast'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Button } from '@/components/ui/FormElements'
import { takeBackup, restoreBackup } from '@/app/actions/backup'
import type { BackupInfo, BackupCounts } from '@/app/actions/backup'

const LABELS: Record<keyof BackupCounts, string> = {
  investments: 'صندوق سرمایه گذاری',
  stocked_investments: 'سرمایه stock شده',
  demands: 'مطالبات',
  scholarships: 'بورس دانشگاه',
  withdrawals: 'برداشت ها',
  transactions: 'صندوق جاری (تراکنش‌ها)',
}

// Fixed timezone so server and client render the same text
function formatBackupTime(iso: string): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Istanbul',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false,
  }).formatToParts(new Date(iso))
  const g = (t: string) => parts.find(p => p.type === t)?.value ?? ''
  return `${g('day')}/${g('month')}/${g('year')} - ${g('hour')}:${g('minute')}`
}

function downloadJson(createdAt: string, payload: unknown) {
  const stamp = formatBackupTime(createdAt).replace(/[/: ]/g, '').replace('-', '_')
  const blob = new Blob([JSON.stringify({ created_at: createdAt, ...(payload as object) }, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `backup_${stamp}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export function BackupClient({ info: initial }: { info: BackupInfo }) {
  const [info, setInfo] = useState<BackupInfo>(initial)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  const handleBackup = () => {
    startTransition(async () => {
      const res = await takeBackup()
      if (res.error || !res.data) {
        toast.error('خطا در گرفتن پشتیبان.')
        return
      }
      setInfo({ created_at: res.data.created_at, counts: res.data.counts })
      downloadJson(res.data.created_at, res.data.data)
      toast.success('پشتیبان گرفته شد و فایل دانلود شد.')
    })
  }

  const handleRestore = () => {
    startTransition(async () => {
      const res = await restoreBackup()
      setConfirmOpen(false)
      if (res.error) {
        toast.error('خطا در بازیابی. اطلاعات فعلی بدون تغییر ماند.')
        return
      }
      toast.success('اطلاعات با آخرین پشتیبان جایگزین شد.')
    })
  }

  return (
    <div className="space-y-4">
      {/* Last backup note */}
      <div className="rounded-2xl p-5" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <div className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>آخرین پشتیبان</div>
        {info ? (
          <>
            <div className="text-lg font-bold" style={{ color: 'var(--accent-green)', direction: 'ltr', textAlign: 'right' }}>
              {formatBackupTime(info.created_at)}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4">
              {(Object.keys(LABELS) as (keyof BackupCounts)[]).map(k => (
                <div key={k} className="rounded-xl px-3 py-2" style={{ background: 'var(--bg-elevated)' }}>
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{LABELS[k]}</div>
                  <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{info.counts[k]}</div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-sm font-medium" style={{ color: 'var(--accent-gold)' }}>هنوز هیچ پشتیبانی گرفته نشده است.</div>
        )}
      </div>

      {/* Actions */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-2xl p-5 space-y-3" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>گرفتن پشتیبان</div>
          <p className="text-xs leading-6" style={{ color: 'var(--text-muted)' }}>
            از تمام اطلاعات نسخه‌ای ذخیره می‌شود (جایگزین پشتیبان قبلی) و هم‌زمان یک فایل JSON روی دستگاه شما دانلود می‌شود.
          </p>
          <Button onClick={handleBackup} variant="primary" isLoading={isPending} className="w-full">
            گرفتن پشتیبان
          </Button>
        </div>

        <div className="rounded-2xl p-5 space-y-3" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>بازیابی پشتیبان</div>
          <p className="text-xs leading-6" style={{ color: 'var(--text-muted)' }}>
            تمام اطلاعات فعلی حذف و با آخرین پشتیبان جایگزین می‌شود. هر چیزی که بعد از پشتیبان ثبت شده باشد از بین می‌رود.
          </p>
          <Button
            onClick={() => setConfirmOpen(true)}
            variant="danger"
            disabled={!info || isPending}
            className="w-full"
          >
            بازیابی پشتیبان
          </Button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleRestore}
        title="بازیابی پشتیبان"
        message={`تمام اطلاعات فعلی با پشتیبان ${info ? formatBackupTime(info.created_at) : ''} جایگزین می‌شود و این عمل قابل بازگشت نیست. ادامه می‌دهید؟`}
        confirmLabel="بله، جایگزین کن"
        loadingLabel="در حال بازیابی..."
        isLoading={isPending}
      />
    </div>
  )
}
