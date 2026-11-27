import { getInvestments } from '@/app/actions/investments'
import { InvestmentsClient } from '@/components/modules/InvestmentsClient'

export const dynamic = 'force-dynamic'

export default async function InvestmentsPage() {
  const data = await getInvestments()

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>صندوق سرمایه گذاری</h2>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          این بخش هیچ تأثیری بر صندوق جاری ندارد
        </p>
      </div>
      <InvestmentsClient data={data} />
    </div>
  )
}
