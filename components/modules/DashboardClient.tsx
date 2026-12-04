'use client'

import { useState, useMemo } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  ReferenceLine,
} from 'recharts'
import { formatCurrency, formatCurrencyWithSign } from '@/lib/currency'
import { formatDateDisplay } from '@/lib/date'
import { Badge } from '@/components/ui/Badge'
import type {
  FinancialSummary,
  Transaction,
  Currency,
  Investment,
  StockedInvestment,
  Demand,
  Scholarship,
} from '@/lib/types'

interface MonthlyStat {
  month: string
  try_income: number
  try_expense: number
  usd_income: number
  usd_expense: number
}

interface Props {
  summaries: FinancialSummary[]
  monthlyStats: MonthlyStat[]
  recentTransactions: Transaction[]
  investments: Investment[]
  stockedInvestments: StockedInvestment[]
  demands: Demand[]
  scholarships: Scholarship[]
}

const SOURCE_META: Record<string, { label: string; color: string }> = {
  stocked_investment: { label: 'سرمایه stock شده', color: '#3b82f6' },
  demand: { label: 'مطالبات', color: '#10b981' },
  scholarship: { label: 'بورس دانشگاه', color: '#8b5cf6' },
  manual: { label: 'ثبت دستی', color: '#f59e0b' },
}

const tooltipStyle = {
  backgroundColor: 'var(--bg-card)',
  borderColor: 'var(--border)',
  borderRadius: '10px',
  color: 'var(--text-primary)',
  fontSize: '12px',
  direction: 'rtl' as const,
}

export function DashboardClient({
  summaries,
  monthlyStats,
  recentTransactions,
  investments,
  stockedInvestments,
  demands,
  scholarships,
}: Props) {
  // Default currency is USD
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>('USD')

  const usdSummary = summaries.find(s => s.currency === 'USD') || {
    total_income: 0,
    total_expense: 0,
    balance: 0,
  }
  const trySummary = summaries.find(s => s.currency === 'TRY') || {
    total_income: 0,
    total_expense: 0,
    balance: 0,
  }

  const currentSummary = selectedCurrency === 'USD' ? usdSummary : trySummary
  const currencyLabel = selectedCurrency === 'USD' ? 'دلار' : 'لیر'
  const fmt = (v: unknown) => formatCurrency(Number(v ?? 0), selectedCurrency)

  const chartData = monthlyStats.map(stat => ({
    name: stat.month,
    درآمد: selectedCurrency === 'USD' ? stat.usd_income : stat.try_income,
    هزینه: selectedCurrency === 'USD' ? stat.usd_expense : stat.try_expense,
    تراز:
      selectedCurrency === 'USD'
        ? stat.usd_income - stat.usd_expense
        : stat.try_income - stat.try_expense,
  }))

  // 1. Income breakdown by source (Donut Chart)
  const incomeBySource = useMemo(() => {
    const totals: Record<string, number> = {}
    for (const tx of recentTransactions) {
      if (tx.currency !== selectedCurrency || tx.type !== 'income') continue
      const key = tx.source_type && SOURCE_META[tx.source_type] ? tx.source_type : 'manual'
      totals[key] = (totals[key] || 0) + Number(tx.amount)
    }
    return Object.entries(totals)
      .filter(([, value]) => value > 0)
      .map(([key, value]) => ({
        key,
        name: SOURCE_META[key].label,
        value,
        color: SOURCE_META[key].color,
      }))
      .sort((a, b) => b.value - a.value)
  }, [recentTransactions, selectedCurrency])

  const totalSourceIncome = incomeBySource.reduce((s, d) => s + d.value, 0)

  // 2. Settled vs Pending across modules (Stacked Bar Chart)
  const pipelineData = useMemo(() => {
    const sum = <T,>(arr: T[], pred: (item: T) => boolean, val: (item: T) => number) =>
      arr.filter(pred).reduce((acc, item) => acc + val(item), 0)

    const curStocked = stockedInvestments.filter(i => i.currency === selectedCurrency)
    const curDemands = demands.filter(i => i.currency === selectedCurrency)
    const curScholarships = scholarships.filter(i => i.currency === selectedCurrency)
    const curInvestments = investments.filter(i => i.currency === selectedCurrency)

    return [
      {
        name: 'سرمایه stock',
        تکمیل‌شده: sum(curStocked, i => i.is_released, i => Number(i.price)),
        درانتظار: sum(curStocked, i => !i.is_released, i => Number(i.price)),
      },
      {
        name: 'مطالبات',
        تکمیل‌شده: sum(curDemands, i => i.is_settled, i => Number(i.price)),
        درانتظار: sum(curDemands, i => !i.is_settled, i => Number(i.price)),
      },
      {
        name: 'بورس دانشگاه',
        تکمیل‌شده: sum(curScholarships, i => i.is_sold, i => Number(i.price)),
        درانتظار: sum(curScholarships, i => !i.is_sold, i => Number(i.price)),
      },
      {
        name: 'سرمایه‌گذاری',
        تکمیل‌شده: sum(curInvestments, i => i.is_settled, i => Number(i.quantity)),
        درانتظار: sum(curInvestments, i => !i.is_settled, i => Number(i.quantity)),
      },
    ]
  }, [stockedInvestments, demands, scholarships, investments, selectedCurrency])

  const hasPipelineData = pipelineData.some(d => d.تکمیل‌شده > 0 || d.درانتظار > 0)
  const totalPending = pipelineData.reduce((s, d) => s + d.درانتظار, 0)

  // Total money across all buckets (no double-counting: settled/released/sold items are already in Current Money)
  const totalMoneyBreakdown = useMemo(() => {
    const currentMoney = Number(currentSummary.balance)
    const totalInvestments = investments
      .filter(i => i.currency === selectedCurrency)
      .reduce((s, i) => s + Number(i.quantity), 0)
    const pendingStocked = stockedInvestments
      .filter(i => i.currency === selectedCurrency && !i.is_released)
      .reduce((s, i) => s + Number(i.price), 0)
    const pendingDemands = demands
      .filter(i => i.currency === selectedCurrency && !i.is_settled)
      .reduce((s, i) => s + Number(i.price), 0)
    const pendingScholarships = scholarships
      .filter(i => i.currency === selectedCurrency && !i.is_sold)
      .reduce((s, i) => s + Number(i.price), 0)

    const total = currentMoney + totalInvestments + pendingStocked + pendingDemands + pendingScholarships

    return {
      total,
      parts: [
        { label: 'صندوق جاری', value: currentMoney },
        { label: 'سرمایه‌گذاری', value: totalInvestments },
        { label: 'سرمایه stock (در انتظار)', value: pendingStocked },
        { label: 'مطالبات (تسویه‌نشده)', value: pendingDemands },
        { label: 'بورس دانشگاه (فروش‌نرفته)', value: pendingScholarships },
      ],
    }
  }, [currentSummary.balance, investments, stockedInvestments, demands, scholarships, selectedCurrency])

  // 3. Cumulative balance over time (Line Chart)
  const cumulativeData = useMemo(() => {
    const byDate = new Map<string, number>()
    for (const tx of recentTransactions) {
      if (tx.currency !== selectedCurrency) continue
      const delta = tx.type === 'income' ? Number(tx.amount) : -Number(tx.amount)
      byDate.set(tx.transaction_date, (byDate.get(tx.transaction_date) || 0) + delta)
    }
    const sorted = [...byDate.entries()].sort(([a], [b]) => a.localeCompare(b))
    const points: { date: string; موجودی: number }[] = []
    let running = 0
    for (const [date, delta] of sorted) {
      running += delta
      points.push({
        date: formatDateDisplay(date),
        موجودی: Math.round(running * 100) / 100,
      })
    }
    return points
  }, [recentTransactions, selectedCurrency])

  const filteredRecent = recentTransactions
    .filter(t => t.currency === selectedCurrency)
    .slice(0, 7)

  return (
    <div className="space-y-6">
      {/* Top Banner & Currency Switcher */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
            نمای کلی وضعیت مالی
          </h2>
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
            گزارش یکپارچه صندوق جاری، درآمدها و مصارف
          </p>
        </div>

        {/* Currency Toggle with USD first */}
        <div className="flex rounded-xl p-1 border" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
          <button
            onClick={() => setSelectedCurrency('USD')}
            className="px-4 py-1.5 rounded-lg text-xs font-bold transition-all"
            style={{
              background: selectedCurrency === 'USD' ? 'var(--accent-blue)' : 'transparent',
              color: selectedCurrency === 'USD' ? '#fff' : 'var(--text-secondary)',
            }}
          >
            دلار آمریکا ($)
          </button>
          <button
            onClick={() => setSelectedCurrency('TRY')}
            className="px-4 py-1.5 rounded-lg text-xs font-bold transition-all"
            style={{
              background: selectedCurrency === 'TRY' ? 'var(--accent-blue)' : 'transparent',
              color: selectedCurrency === 'TRY' ? '#fff' : 'var(--text-secondary)',
            }}
          >
            لیر ترکیه (₺)
          </button>
        </div>
      </div>

      {/* Total Money (Grand Total across all modules) */}
      <div
        className="rounded-2xl p-5 border relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, var(--bg-card) 0%, var(--accent-navy) 100%)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                کل دارایی (مجموع کل سرمایه)
              </span>
              <span
                className="text-xs px-2 py-0.5 rounded-full font-bold"
                style={{ background: 'var(--accent-blue-dim)', color: 'var(--accent-blue-light)' }}
              >
                {selectedCurrency}
              </span>
            </div>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              مجموع صندوق جاری، صندوق سرمایه‌گذاری، سرمایه stock، مطالبات و بورس دانشگاه
            </p>
          </div>
          <div
            className="text-3xl font-extrabold font-mono"
            style={{ color: totalMoneyBreakdown.total >= 0 ? 'var(--accent-blue-light)' : 'var(--accent-red)' }}
          >
            {formatCurrency(totalMoneyBreakdown.total, selectedCurrency)}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 mt-4 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
          {totalMoneyBreakdown.parts.map(part => (
            <div
              key={part.label}
              className="rounded-xl px-3 py-2"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
            >
              <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                {part.label}
              </div>
              <div
                className="text-sm font-bold font-mono mt-0.5"
                style={{ color: part.value < 0 ? 'var(--accent-red)' : 'var(--text-primary)' }}
              >
                {formatCurrency(part.value, selectedCurrency)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Financial Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Current Balance */}
        <div
          className="rounded-2xl p-5 border relative overflow-hidden flex flex-col justify-between"
          style={{
            background: 'linear-gradient(145deg, var(--bg-card), var(--accent-navy))',
            borderColor: 'var(--border)',
          }}
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                موجودی صندوق جاری
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full font-bold" style={{ background: 'var(--accent-blue-dim)', color: 'var(--accent-blue-light)' }}>
                {selectedCurrency}
              </span>
            </div>
            <div
              className="text-2xl font-extrabold font-mono mt-1"
              style={{ color: Number(currentSummary.balance) >= 0 ? '#10b981' : '#ef4444' }}
            >
              {formatCurrency(Number(currentSummary.balance), selectedCurrency)}
            </div>
          </div>
          <div className="text-[11px] mt-4 pt-2 border-t" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
            تراز کل دریافتی و پرداختی
          </div>
        </div>

        {/* Total Incoming */}
        <div
          className="rounded-2xl p-5 border flex flex-col justify-between"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                کل دریافتی (ورودی)
              </span>
              <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent-green-dim)', color: 'var(--accent-green)' }}>
                ↓
              </div>
            </div>
            <div className="text-2xl font-bold font-mono mt-1" style={{ color: 'var(--accent-green)' }}>
              {formatCurrency(Number(currentSummary.total_income), selectedCurrency)}
            </div>
          </div>
          <div className="text-[11px] mt-4 pt-2 border-t" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
            از مطالبات، سرمایه stock شده، بورس دانشگاه و واریزها
          </div>
        </div>

        {/* Total Outgoing */}
        <div
          className="rounded-2xl p-5 border flex flex-col justify-between"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                کل مصارف (خروجی)
              </span>
              <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent-red-dim)', color: 'var(--accent-red)' }}>
                ↑
              </div>
            </div>
            <div className="text-2xl font-bold font-mono mt-1" style={{ color: 'var(--accent-red)' }}>
              {formatCurrency(Number(currentSummary.total_expense), selectedCurrency)}
            </div>
          </div>
          <div className="text-[11px] mt-4 pt-2 border-t" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
            برداشت ها و کسر دستی
          </div>
        </div>

        {/* Balance Ratio */}
        <div
          className="rounded-2xl p-5 border flex flex-col justify-between"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                نسبت پس‌انداز
              </span>
              <span className="text-xs font-bold" style={{ color: 'var(--accent-blue-light)' }}>
                شاخص مالی
              </span>
            </div>
            <div className="text-2xl font-bold font-mono mt-1" style={{ color: 'var(--text-primary)' }}>
              {Number(currentSummary.total_income) > 0
                ? `${Math.max(
                    0,
                    Math.round(
                      (Number(currentSummary.balance) / Number(currentSummary.total_income)) * 100
                    )
                  )}%`
                : '0%'}
            </div>
          </div>
          <div className="text-[11px] mt-4 pt-2 border-t" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
            درصد نگهداری سرمایه از کل ورودی
          </div>
        </div>
      </div>

      {/* Charts Row 1: Monthly Income vs Expense & Monthly Net Flow */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart: Income vs Expense */}
        <div
          className="rounded-2xl p-5 border"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              مقایسه درآمد و مصارف ({currencyLabel})
            </h3>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              ماه‌های اخیر
            </span>
          </div>

          <div className="h-64 w-full">
            {chartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs" style={{ color: 'var(--text-muted)' }}>
                داده‌ای برای نمایش نمودار یافت نشد.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.6} />
                  <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={11} tickLine={false} />
                  <YAxis stroke="var(--text-secondary)" fontSize={11} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={fmt} />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Bar dataKey="درآمد" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="هزینه" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Area Chart: Monthly Net Savings */}
        <div
          className="rounded-2xl p-5 border"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              روند خالص پس‌انداز ماهانه ({currencyLabel})
            </h3>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              جریان نقدینگی
            </span>
          </div>

          <div className="h-64 w-full">
            {chartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs" style={{ color: 'var(--text-muted)' }}>
                داده‌ای برای نمایش نمودار یافت نشد.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="balanceGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.6} />
                  <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={11} tickLine={false} />
                  <YAxis stroke="var(--text-secondary)" fontSize={11} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={fmt} />
                  <Area
                    type="monotone"
                    dataKey="تراز"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#balanceGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Charts Row 2: Income Sources Breakdown & Settled vs Pending Pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Donut Chart: Income by Source */}
        <div
          className="rounded-2xl p-5 border"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              ترکیب منابع درآمد ({currencyLabel})
            </h3>
            <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
              {formatCurrency(totalSourceIncome, selectedCurrency)}
            </span>
          </div>

          {incomeBySource.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-xs" style={{ color: 'var(--text-muted)' }}>
              درآمدی با این ارز ثبت نشده است.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={incomeBySource}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={3}
                      strokeWidth={0}
                    >
                      {incomeBySource.map(entry => (
                        <Cell key={entry.key} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} formatter={fmt} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2.5">
                {incomeBySource.map(item => {
                  const pct = totalSourceIncome > 0 ? Math.round((item.value / totalSourceIncome) * 100) : 0
                  return (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-2 rounded-xl px-3 py-2"
                      style={{ background: 'var(--bg-elevated)' }}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: item.color }} />
                        <span className="text-xs font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                          {item.name}
                        </span>
                      </div>
                      <div className="text-left flex-shrink-0">
                        <div className="text-xs font-bold font-mono" style={{ color: 'var(--text-primary)' }}>
                          {formatCurrency(item.value, selectedCurrency)}
                        </div>
                        <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                          {pct}%
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* Stacked Bar Chart: Settled vs Pending Pipeline */}
        <div
          className="rounded-2xl p-5 border"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              وضعیت تسویه بخش‌ها ({currencyLabel})
            </h3>
            <span className="text-xs" style={{ color: 'var(--accent-gold)' }}>
              در انتظار: {formatCurrency(totalPending, selectedCurrency)}
            </span>
          </div>

          <div className="h-64 w-full">
            {!hasPipelineData ? (
              <div className="h-full flex items-center justify-center text-xs" style={{ color: 'var(--text-muted)' }}>
                موردی با این ارز در بخش‌ها ثبت نشده است.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pipelineData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.6} />
                  <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={11} tickLine={false} />
                  <YAxis stroke="var(--text-secondary)" fontSize={11} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={fmt} />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Bar dataKey="تکمیل‌شده" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="درانتظار" stackId="a" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Charts Row 3: Cumulative Balance Growth */}
      <div
        className="rounded-2xl p-5 border"
        style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
            روند تجمعی موجودی صندوق جاری ({currencyLabel})
          </h3>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            تغییرات کل موجودی در طول زمان
          </span>
        </div>

        <div className="h-64 w-full">
          {cumulativeData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs" style={{ color: 'var(--text-muted)' }}>
              تراکنشی برای رسم نمودار تجمعی یافت نشد.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={cumulativeData} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.6} />
                <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--text-secondary)" fontSize={11} tickLine={false} />
                <ReferenceLine y={0} stroke="#64748b" strokeDasharray="4 4" />
                <Tooltip contentStyle={tooltipStyle} formatter={fmt} />
                <Line
                  type="monotone"
                  dataKey="موجودی"
                  stroke="#8b5cf6"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: '#8b5cf6' }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recent Transactions List */}
      <div
        className="rounded-2xl border overflow-hidden"
        style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
      >
        <div className="p-4 flex items-center justify-between border-b" style={{ borderColor: 'var(--border)' }}>
          <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
            آخرین تراکنش‌های ثبت‌شده ({currencyLabel})
          </h3>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            نمایش آخرین 7 مورد
          </span>
        </div>

        {filteredRecent.length === 0 ? (
          <div className="p-8 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
            هیچ تراکنشی با این ارز ثبت نشده است.
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
            {filteredRecent.map(tx => {
              const isIncome = tx.type === 'income'
              return (
                <div key={tx.id} className="p-4 flex items-center justify-between hover:bg-[var(--bg-card-hover)] transition-colors">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm"
                      style={{
                        background: isIncome ? 'var(--accent-green-dim)' : 'var(--accent-red-dim)',
                        color: isIncome ? 'var(--accent-green)' : 'var(--accent-red)',
                      }}
                    >
                      {isIncome ? '↓' : '↑'}
                    </div>
                    <div>
                      <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                        {tx.description}
                      </div>
                      <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                        {formatDateDisplay(tx.transaction_date)}
                      </div>
                    </div>
                  </div>

                  <div className="text-left font-mono">
                    <div
                      className="text-sm font-bold"
                      style={{ color: isIncome ? '#10b981' : '#ef4444' }}
                    >
                      {formatCurrencyWithSign(Number(tx.amount), tx.currency, tx.type)}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      <Badge variant={isIncome ? 'success' : 'danger'}>
                        {isIncome ? 'دریافتی' : 'پرداختی'}
                      </Badge>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
