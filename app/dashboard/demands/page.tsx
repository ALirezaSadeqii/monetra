import { getDemands } from '@/app/actions/demands'
import { DemandsClient } from '@/components/modules/DemandsClient'

export const dynamic = 'force-dynamic'

export default async function DemandsPage() {
  const data = await getDemands()
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>مطالبات</h2>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>وقتی تسویه شود، مبلغ به صندوق جاری اضافه می‌شود</p>
      </div>
      <DemandsClient
        data={data}
        sectionTitle="مطالبات"
        sectionDesc="وقتی تسویه شود، مبلغ به صندوق جاری اضافه می‌شود"
        createLabel="افزودن مطالبه"
        settledLabel="تسویه شده"
        notSettledLabel="تسویه نشده"
      />
    </div>
  )
}
