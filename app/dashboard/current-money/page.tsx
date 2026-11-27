import { getTransactions, getFinancialSummary } from '@/app/actions/transactions'
import { CurrentMoneyClient } from '@/components/modules/CurrentMoneyClient'

export const dynamic = 'force-dynamic'

export default async function CurrentMoneyPage() {
  const [transactions, summaries] = await Promise.all([
    getTransactions(),
    getFinancialSummary(),
  ])

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
          دفتر کل و موجودی فعلی
        </h2>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          محاسبه دقیق مانده حساب‌ها و تاریخچه کامل واریز و برداشت‌ها
        </p>
      </div>
      <CurrentMoneyClient initialTransactions={transactions} initialSummaries={summaries} />
    </div>
  )
}
