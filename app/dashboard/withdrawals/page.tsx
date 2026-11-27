import { getWithdrawals } from '@/app/actions/withdrawals'
import { WithdrawalsClient } from '@/components/modules/WithdrawalsClient'

export const dynamic = 'force-dynamic'

export default async function WithdrawalsPage() {
  const data = await getWithdrawals()
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>برداشت ها</h2>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>هر برداشت بلافاصله از صندوق جاری کسر می‌شود</p>
      </div>
      <WithdrawalsClient data={data} />
    </div>
  )
}
