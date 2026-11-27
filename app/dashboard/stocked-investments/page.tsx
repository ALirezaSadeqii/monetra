import { getStockedInvestments } from '@/app/actions/stocked-investments'
import { StockedInvestmentsClient } from '@/components/modules/StockedInvestmentsClient'

export const dynamic = 'force-dynamic'

export default async function StockedInvestmentsPage() {
  const data = await getStockedInvestments()
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>سرمایه stock شده</h2>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          وقتی آزادشده باشد مبلغ به صندوق جاری اضافه می‌شود
        </p>
      </div>
      <StockedInvestmentsClient data={data} />
    </div>
  )
}
