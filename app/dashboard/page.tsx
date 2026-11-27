import { getFinancialSummary, getMonthlyStats, getTransactions } from '@/app/actions/transactions'
import { DashboardClient } from '@/components/modules/DashboardClient'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const [summaries, monthlyStats, transactions] = await Promise.all([
    getFinancialSummary(),
    getMonthlyStats(6),
    getTransactions(),
  ])

  return (
    <div className="space-y-4">
      <DashboardClient
        summaries={summaries}
        monthlyStats={monthlyStats}
        recentTransactions={transactions}
      />
    </div>
  )
}
