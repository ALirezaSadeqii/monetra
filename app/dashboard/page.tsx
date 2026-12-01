import { getFinancialSummary, getMonthlyStats, getTransactions } from '@/app/actions/transactions'
import { getInvestments } from '@/app/actions/investments'
import { getStockedInvestments } from '@/app/actions/stocked-investments'
import { getDemands } from '@/app/actions/demands'
import { getScholarships } from '@/app/actions/scholarships'
import { DashboardClient } from '@/components/modules/DashboardClient'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const [summaries, monthlyStats, transactions, investments, stockedInvestments, demands, scholarships] =
    await Promise.all([
      getFinancialSummary(),
      getMonthlyStats(6),
      getTransactions(),
      getInvestments(),
      getStockedInvestments(),
      getDemands(),
      getScholarships(),
    ])

  return (
    <div className="space-y-4">
      <DashboardClient
        summaries={summaries}
        monthlyStats={monthlyStats}
        recentTransactions={transactions}
        investments={investments}
        stockedInvestments={stockedInvestments}
        demands={demands}
        scholarships={scholarships}
      />
    </div>
  )
}
