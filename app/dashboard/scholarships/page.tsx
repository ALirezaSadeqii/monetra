import { getScholarships } from '@/app/actions/scholarships'
import { ScholarshipsClient } from '@/components/modules/ScholarshipsClient'

export const dynamic = 'force-dynamic'

export default async function ScholarshipsPage() {
  const data = await getScholarships()
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>بورس دانشگاه</h2>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>وقتی فروخته شود، مبلغ به صندوق جاری اضافه می‌شود</p>
      </div>
      <ScholarshipsClient data={data} />
    </div>
  )
}
