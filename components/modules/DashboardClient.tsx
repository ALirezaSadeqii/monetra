'use client'

import { useState } from 'react'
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
} from 'recharts'
import { formatCurrency, formatCurrencyWithSign } from '@/lib/currency'
import { formatDateDisplay } from '@/lib/date'
import { Badge } from '@/components/ui/Badge'
import type { FinancialSummary, Transaction, Currency } from '@/lib/types'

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
}

export function DashboardClient({ summaries, monthlyStats, recentTransactions }: Props) {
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

  const chartData = monthlyStats.map(stat => ({
    name: stat.month,
    درآمد: selectedCurrency === 'USD' ? stat.usd_income : stat.try_income,
    هزینه: selectedCurrency === 'USD' ? stat.usd_expense : stat.try_expense,
    تراز:
      selectedCurrency === 'USD'
        ? stat.usd_income - stat.usd_expense
        : stat.try_income - stat.try_expense,
  }))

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

      {/* Financial Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Current Balance */}
        <div
          className="rounded-2xl p-5 border relative overflow-hidden flex flex-col justify-between"
          style={{
            background: 'linear-gradient(145deg, #111827, #0f1e3c)',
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
            <div className="text-2xl font-bold font-mono mt-1 text-emerald-400">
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
            <div className="text-2xl font-bold font-mono mt-1 text-rose-400">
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
                  )}٪`
                : '۰٪'}
            </div>
          </div>
          <div className="text-[11px] mt-4 pt-2 border-t" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
            درصد نگهداری سرمایه از کل ورودی
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart: Income vs Expense */}
        <div
          className="rounded-2xl p-5 border"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              مقایسه درآمد و مصارف ({selectedCurrency === 'USD' ? 'دلار' : 'لیر'})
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
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" opacity={0.6} />
                  <XAxis dataKey="name" stroke="#8fa3cc" fontSize={11} tickLine={false} />
                  <YAxis stroke="#8fa3cc" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#111827',
                      borderColor: '#1e2d4a',
                      borderRadius: '8px',
                      color: '#f0f4ff',
                      fontSize: '12px',
                      direction: 'rtl',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Bar dataKey="درآمد" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="هزینه" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Area Chart: Trend */}
        <div
          className="rounded-2xl p-5 border"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              روند خالص پس‌انداز ماهانه ({selectedCurrency === 'USD' ? 'دلار' : 'لیر'})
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
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" opacity={0.6} />
                  <XAxis dataKey="name" stroke="#8fa3cc" fontSize={11} tickLine={false} />
                  <YAxis stroke="#8fa3cc" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#111827',
                      borderColor: '#1e2d4a',
                      borderRadius: '8px',
                      color: '#f0f4ff',
                      fontSize: '12px',
                      direction: 'rtl',
                    }}
                  />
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

      {/* Recent Transactions List */}
      <div
        className="rounded-2xl border overflow-hidden"
        style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
      >
        <div className="p-4 flex items-center justify-between border-b" style={{ borderColor: 'var(--border)' }}>
          <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
            آخرین تراکنش‌های ثبت‌شده ({selectedCurrency === 'USD' ? 'دلار' : 'لیر'})
          </h3>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            نمایش آخرین ۷ مورد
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
                <div key={tx.id} className="p-4 flex items-center justify-between hover:bg-white/[0.01] transition-colors">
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
