'use client'

import { useState, useTransition, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { useSelection, SelectBar, RowCheck, SelectAllCheck } from '@/components/ui/BulkSelect'
import { Modal } from '@/components/ui/Modal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Badge } from '@/components/ui/Badge'
import { Button, Input, Select, FormField } from '@/components/ui/FormElements'
import { DateInput } from '@/components/ui/DateInput'
import { EmptyState } from '@/components/ui/LoadingStates'
import { formatDateDisplay, todayGregorian } from '@/lib/date'
import { formatCurrency, formatCurrencyWithSign } from '@/lib/currency'
import {
  createManualTransaction,
  updateManualTransaction,
  deleteManualTransaction,
} from '@/app/actions/transactions'
import type { Transaction, FinancialSummary, Currency, TransactionType } from '@/lib/types'

interface Props {
  initialTransactions: Transaction[]
  initialSummaries: FinancialSummary[]
}

type FormData = {
  description: string
  amount: string
  currency: Currency
  type: TransactionType
  date: string
}

function defaultForm(): FormData {
  return {
    description: '',
    amount: '',
    currency: 'USD',
    type: 'income',
    date: todayGregorian(),
  }
}

export function CurrentMoneyClient({ initialTransactions, initialSummaries }: Props) {
  const router = useRouter()
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions)
  const [summaries, setSummaries] = useState<FinancialSummary[]>(initialSummaries)
  const [modalOpen, setModalOpen] = useState(false)
  const [editItem, setEditItem] = useState<Transaction | null>(null)
  const [deleteItem, setDeleteItem] = useState<Transaction | null>(null)
  const [form, setForm] = useState<FormData>(defaultForm())
  const [search, setSearch] = useState('')
  const [filterCurrency, setFilterCurrency] = useState<'all' | Currency>('all')
  const [filterType, setFilterType] = useState<'all' | TransactionType>('all')
  const [isPending, startTransition] = useTransition()

  // Sync state when server data updates
  useEffect(() => {
    setTransactions(initialTransactions)
  }, [initialTransactions])

  useEffect(() => {
    setSummaries(initialSummaries)
  }, [initialSummaries])

  // Live summaries (USD first)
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

  const filtered = transactions.filter(t => {
    const matchSearch =
      !search || t.description.toLowerCase().includes(search.toLowerCase())
    const matchCurrency = filterCurrency === 'all' || t.currency === filterCurrency
    const matchType = filterType === 'all' || t.type === filterType
    return matchSearch && matchCurrency && matchType
  })

  const sel = useSelection(filtered.filter(i => i.source_type === 'manual').map(i => i.id))
  const [bulkOpen, setBulkOpen] = useState(false)
  const handleBulkDelete = () => {
    const list = [...sel.selected]
    startTransition(async () => {
      try {
        const results = await Promise.all(list.map(id => deleteManualTransaction(id)))
        const failed = results.filter(r => r.error).length
        if (failed) toast.error(`${failed} مورد حذف نشد.`)
        else toast.success(`${list.length} مورد حذف شد.`)
        sel.clear()
        setBulkOpen(false)
      } catch { toast.error('خطا در حذف گروهی.') }
    })
  }

  const openCreate = () => {
    setEditItem(null)
    setForm(defaultForm())
    setModalOpen(true)
  }

  const openEdit = (item: Transaction) => {
    if (item.source_type !== 'manual') {
      toast.error('فقط تراکنش‌های دستی قابل ویرایش مستقیم هستند. سایر تراکنش‌ها از بخش مربوطه مدیریت می‌شوند.')
      return
    }
    setEditItem(item)
    setForm({
      description: item.description,
      amount: String(item.amount),
      currency: item.currency,
      type: item.type,
      date: item.transaction_date,
    })
    setModalOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.description.trim() || !form.amount || !form.date) {
      toast.error('لطفاً همه فیلدهای الزامی را تکمیل کنید.')
      return
    }

    startTransition(async () => {
      const payload = {
        description: form.description,
        amount: parseFloat(form.amount),
        currency: form.currency,
        type: form.type,
        date: form.date,
      }

      try {
        if (editItem) {
          const { error } = await updateManualTransaction(editItem.id, payload)
          if (error) {
            toast.error(error)
            return
          }
          toast.success('تراکنش دستی با موفقیت به‌روزرسانی شد.')
        } else {
          const { error } = await createManualTransaction(payload)
          if (error) {
            toast.error(error)
            return
          }
          toast.success('تراکنش دستی با موفقیت ثبت شد.')
        }
        setModalOpen(false)
      } catch {
        toast.error('خطایی در برقراری ارتباط با سرور رخ داد.')
      }
    })
  }

  const handleDelete = () => {
    if (!deleteItem) return
    startTransition(async () => {
      try {
        const { error } = await deleteManualTransaction(deleteItem.id)
        if (error) {
          toast.error(error)
          return
        }
        toast.success('تراکنش با موفقیت حذف گردید.')
        setDeleteItem(null)
      } catch {
        toast.error('خطا در حذف تراکنش.')
      }
    })
  }

  const getSourceLabel = (sourceType: string | null) => {
    switch (sourceType) {
      case 'investment':
        return 'صندوق سرمایه گذاری'
      case 'stocked_investment':
        return 'سرمایه stock شده'
      case 'demand':
        return 'مطالبات'
      case 'scholarship':
        return 'بورس دانشگاه'
      case 'withdrawal':
        return 'برداشت ها'
      case 'manual':
      default:
        return 'ثبت دستی'
    }
  }

  return (
    <div className="space-y-6">
      {/* Financial Summary Cards - USD First */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* USD Card (Primary) */}
        <div
          className="rounded-2xl p-5 border relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, var(--bg-card), var(--accent-navy))',
            borderColor: 'var(--border)',
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
              موجودی صندوق جاری (USD)
            </span>
            <span
              className="text-xs px-2.5 py-1 rounded-full font-bold"
              style={{ background: 'var(--accent-green-dim)', color: 'var(--accent-green)' }}
            >
              $ دلار
            </span>
          </div>
          <div
            className="text-3xl font-extrabold tracking-tight mb-4 font-mono"
            style={{ color: Number(usdSummary.balance) >= 0 ? '#10b981' : '#ef4444' }}
          >
            {formatCurrency(Number(usdSummary.balance), 'USD')}
          </div>
          <div className="flex justify-between items-center text-xs pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>کل واریزی‌ها: </span>
              <span className="font-semibold font-mono" style={{ color: 'var(--accent-green)' }}>
                {formatCurrency(Number(usdSummary.total_income), 'USD')}
              </span>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>کل برداشت ها: </span>
              <span className="font-semibold font-mono" style={{ color: 'var(--accent-red)' }}>
                {formatCurrency(Number(usdSummary.total_expense), 'USD')}
              </span>
            </div>
          </div>
        </div>

        {/* TRY Card */}
        <div
          className="rounded-2xl p-5 border relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, var(--bg-card), var(--accent-navy))',
            borderColor: 'var(--border)',
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
              موجودی صندوق جاری (TRY)
            </span>
            <span
              className="text-xs px-2.5 py-1 rounded-full font-bold"
              style={{ background: 'var(--accent-blue-dim)', color: 'var(--accent-blue-light)' }}
            >
              ₺ لیر
            </span>
          </div>
          <div
            className="text-3xl font-extrabold tracking-tight mb-4 font-mono"
            style={{ color: Number(trySummary.balance) >= 0 ? '#10b981' : '#ef4444' }}
          >
            {formatCurrency(Number(trySummary.balance), 'TRY')}
          </div>
          <div className="flex justify-between items-center text-xs pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>کل واریزی‌ها: </span>
              <span className="font-semibold font-mono" style={{ color: 'var(--accent-green)' }}>
                {formatCurrency(Number(trySummary.total_income), 'TRY')}
              </span>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>کل برداشت ها: </span>
              <span className="font-semibold font-mono" style={{ color: 'var(--accent-red)' }}>
                {formatCurrency(Number(trySummary.total_expense), 'TRY')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Toolbar & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <svg
            className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
            style={{ color: 'var(--text-muted)' }}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <Input
            type="text"
            placeholder="جستجو در شرح تراکنش..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pr-10"
          />
        </div>

        <Select
          value={filterCurrency}
          onChange={e => setFilterCurrency(e.target.value as typeof filterCurrency)}
          className="sm:w-32"
        >
          <option value="all">همه ارزها</option>
          <option value="USD">دلار ($)</option>
          <option value="TRY">لیر (₺)</option>
        </Select>

        <Select
          value={filterType}
          onChange={e => setFilterType(e.target.value as typeof filterType)}
          className="sm:w-36"
        >
          <option value="all">همه تراکنش‌ها</option>
          <option value="income">واریز (ورودی)</option>
          <option value="expense">برداشت (خروجی)</option>
        </Select>

        <Button onClick={openCreate} variant="primary" className="flex-shrink-0">
          <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          ثبت تراکنش دستی
        </Button>
      </div>

      {/* Transactions Table / List */}
      <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        {filtered.length === 0 ? (
          <EmptyState message="هیچ تراکنشی ثبت نشده است." />
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    <th className="px-3 py-3 w-10" style={{ background: 'var(--bg-elevated)' }}><SelectAllCheck sel={sel} /></th>
                    {['شرح تراکنش', 'دسته‌بندی مبدا', 'مبلغ', 'ارز', 'نوع', 'تاریخ', 'عملیات'].map(h => (
                      <th
                        key={h}
                        className="px-4 py-3.5 text-xs font-semibold text-right"
                        style={{ color: 'var(--text-muted)', background: 'var(--bg-elevated)' }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item, i) => {
                    const isIncome = item.type === 'income'
                    const isManual = item.source_type === 'manual'
                    return (
                      <tr
                        key={item.id}
                        style={{ borderBottom: i < filtered.length - 1 ? '1px solid var(--border)' : 'none' }}
                        className="hover:bg-[var(--bg-card-hover)] transition-colors"
                      >
                      <td className="px-3 py-3 w-10">{isManual ? <RowCheck sel={sel} id={item.id} /> : null}</td>
                        <td className="px-4 py-3.5">
                          <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                            {item.description}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="text-xs px-2.5 py-1 rounded-md" style={{ background: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}>
                            {getSourceLabel(item.source_type)}
                          </span>
                        </td>
                        <td
                          className="px-4 py-3.5 text-sm font-bold font-mono"
                          style={{
                            color: isIncome ? '#10b981' : '#ef4444',
                            direction: 'ltr',
                            textAlign: 'right',
                          }}
                        >
                          {formatCurrencyWithSign(Number(item.amount), item.currency, item.type)}
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant={item.currency === 'USD' ? 'blue' : 'warning'}>
                            {item.currency}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant={isIncome ? 'success' : 'danger'}>
                            {isIncome ? 'واریز' : 'برداشت'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
                          {formatDateDisplay(item.transaction_date)}
                        </td>
                        <td className="px-4 py-3.5">
                          {isManual ? (
                            <div className="flex gap-2">
                              <button
                                onClick={() => openEdit(item)}
                                className="p-1.5 rounded-lg transition-colors"
                                style={{ color: 'var(--text-muted)' }}
                                onMouseEnter={e => (e.currentTarget.style.color = 'var(--accent-blue-light)')}
                                onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
                                title="ویرایش تراکنش دستی"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                              </button>
                              <button
                                onClick={() => setDeleteItem(item)}
                                className="p-1.5 rounded-lg transition-colors"
                                style={{ color: 'var(--text-muted)' }}
                                onMouseEnter={e => (e.currentTarget.style.color = 'var(--accent-red)')}
                                onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
                                title="حذف تراکنش دستی"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-500 italic">خودکار</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Responsive Cards */}
            <div className="md:hidden divide-y" style={{ borderColor: 'var(--border)' }}>
              <div className="px-4 py-2 flex items-center gap-3 text-xs" style={{ color: 'var(--text-muted)', background: 'var(--bg-elevated)' }}><SelectAllCheck sel={sel} /> انتخاب همه</div>
              {filtered.map(item => {
                const isIncome = item.type === 'income'
                const isManual = item.source_type === 'manual'
                return (
                  <div key={item.id} className="p-4 space-y-2 pr-12 relative">{isManual && <div className="absolute right-3 top-4"><RowCheck sel={sel} id={item.id} /></div>}
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                          {item.description}
                        </div>
                        <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                          منبع: {getSourceLabel(item.source_type)}
                        </div>
                      </div>
                      <div
                        className="text-base font-bold font-mono flex-shrink-0"
                        style={{ color: isIncome ? '#10b981' : '#ef4444' }}
                      >
                        {formatCurrencyWithSign(Number(item.amount), item.currency, item.type)}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <div className="flex items-center gap-2">
                        <Badge variant={isIncome ? 'success' : 'danger'}>
                          {isIncome ? 'واریز' : 'برداشت'}
                        </Badge>
                        <span style={{ color: 'var(--text-secondary)' }}>
                          {formatDateDisplay(item.transaction_date)}
                        </span>
                      </div>

                      {isManual && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => openEdit(item)}
                            className="px-2.5 py-1 rounded-lg text-xs"
                            style={{ background: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}
                          >
                            ویرایش
                          </button>
                          <button
                            onClick={() => setDeleteItem(item)}
                            className="px-2.5 py-1 rounded-lg text-xs"
                            style={{
                              background: 'color-mix(in srgb, var(--accent-red) 10%, transparent)',
                              color: 'var(--accent-red)',
                            }}
                          >
                            حذف
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>

      {/* Manual Transaction Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editItem ? 'ویرایش تراکنش دستی' : 'ثبت تراکنش دستی جدید'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="شرح تراکنش" required id="tx_description">
            <Input
              id="tx_description"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="مثال: واریز نقدی، پاداش، هزینه شخصی..."
              required
            />
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField label="نوع عملیات" required id="tx_type">
              <Select
                id="tx_type"
                value={form.type}
                onChange={e => setForm(f => ({ ...f, type: e.target.value as TransactionType }))}
              >
                <option value="income">واریز (افزایش صندوق جاری)</option>
                <option value="expense">برداشت (کاهش صندوق جاری)</option>
              </Select>
            </FormField>

            <FormField label="ارز" required id="tx_currency">
              <Select
                id="tx_currency"
                value={form.currency}
                onChange={e => setForm(f => ({ ...f, currency: e.target.value as Currency }))}
              >
                <option value="USD">دلار آمریکا ($)</option>
                <option value="TRY">لیر ترکیه (₺)</option>
              </Select>
            </FormField>
          </div>

          <FormField label="مبلغ" required id="tx_amount">
            <Input
              id="tx_amount"
              type="number"
              value={form.amount}
              onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
              placeholder="0"
              step="any"
              min="0"
              required
            />
          </FormField>

          <DateInput
            value={form.date}
            onChange={d => setForm(f => ({ ...f, date: d }))}
            label="تاریخ تراکنش"
            required
          />

          <div className="flex gap-3 pt-3">
            <Button type="submit" variant="primary" isLoading={isPending} className="flex-1">
              {editItem ? 'ذخیره تغییرات' : 'ثبت تراکنش'}
            </Button>
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)} className="flex-1">
              انصراف
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <SelectBar sel={sel} onDelete={() => setBulkOpen(true)} />
      <ConfirmDialog
        isOpen={bulkOpen} onClose={() => setBulkOpen(false)} onConfirm={handleBulkDelete}
        title="حذف گروهی"
        message={`آیا از حذف ${sel.selected.size} مورد انتخاب‌شده مطمئن هستید؟ این عمل قابل بازگشت نیست.`}
        isLoading={isPending}
      />
      <ConfirmDialog
        isOpen={!!deleteItem}
        onClose={() => setDeleteItem(null)}
        onConfirm={handleDelete}
        title="حذف تراکنش دستی"
        message={`آیا از حذف تراکنش "${deleteItem?.description}" اطمینان دارید؟ این عمل بر صندوق جاری تأثیر خواهد گذاشت.`}
        isLoading={isPending}
      />
    </div>
  )
}
