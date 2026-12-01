'use client'

import { useState, useTransition, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { useSelection, SelectBar, RowCheck, SelectAllCheck } from '@/components/ui/BulkSelect'
import { Modal } from '@/components/ui/Modal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Badge } from '@/components/ui/Badge'
import { Button, Input, Textarea, Select, FormField } from '@/components/ui/FormElements'
import { JalaliDateInput } from '@/components/ui/JalaliDateInput'
import { EmptyState } from '@/components/ui/LoadingStates'
import { formatJalaliDisplay, todayGregorian } from '@/lib/date'
import { formatCurrency } from '@/lib/currency'
import { createInvestment, updateInvestment, deleteInvestment } from '@/app/actions/investments'
import type { Investment } from '@/lib/types'

interface Props { data: Investment[] }

type FormData = {
  work_name: string
  quantity: string
  currency: string
  date: string
  is_settled: string
  notes: string
}

function defaultForm(): FormData {
  return { work_name: '', quantity: '', currency: 'USD', date: todayGregorian(), is_settled: 'false', notes: '' }
}

export function InvestmentsClient({ data }: Props) {
  const router = useRouter()
  const [items, setItems] = useState<Investment[]>(data)
  const [modalOpen, setModalOpen] = useState(false)
  const [editItem, setEditItem] = useState<Investment | null>(null)
  const [deleteItem, setDeleteItem] = useState<Investment | null>(null)
  const [form, setForm] = useState<FormData>(defaultForm())
  const [search, setSearch] = useState('')
  const [filterCurrency, setFilterCurrency] = useState<'all' | 'USD' | 'TRY'>('all')
  const [filterSettled, setFilterSettled] = useState<'all' | 'done' | 'not_done'>('all')
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    setItems(data)
  }, [data])

  const filtered = items.filter(item => {
    const matchSearch = !search || item.work_name.toLowerCase().includes(search.toLowerCase())
    const matchSettled =
      filterSettled === 'all' ||
      (filterSettled === 'done' && item.is_settled) ||
      (filterSettled === 'not_done' && !item.is_settled)
    const matchCurrency = filterCurrency === 'all' || item.currency === filterCurrency
    return matchSearch && matchSettled && matchCurrency
  })

  const sel = useSelection(filtered.map(i => i.id))
  const [bulkOpen, setBulkOpen] = useState(false)
  const handleBulkDelete = () => {
    const list = [...sel.selected]
    startTransition(async () => {
      try {
        const results = await Promise.all(list.map(async id => { await deleteInvestment(id); return { error: null as string | null } }))
        const failed = results.filter(r => r.error).length
        if (failed) toast.error(`${failed} مورد حذف نشد.`)
        else toast.success(`${list.length} مورد حذف شد.`)
        sel.clear()
        setBulkOpen(false)
      } catch { toast.error('خطا در حذف گروهی.') }
    })
  }

  const openCreate = () => { setEditItem(null); setForm(defaultForm()); setModalOpen(true) }
  const openEdit = (item: Investment) => {
    setEditItem(item)
    setForm({ work_name: item.work_name, quantity: String(item.quantity), currency: item.currency, date: item.date, is_settled: String(item.is_settled), notes: item.notes || '' })
    setModalOpen(true)
  }

  const handleToggleSettled = (item: Investment) => {
    startTransition(async () => {
      try {
        const nextState = !item.is_settled
        const fd = new FormData()
        fd.set('work_name', item.work_name)
        fd.set('quantity', String(item.quantity))
        fd.set('currency', item.currency)
        fd.set('date', item.date)
        fd.set('is_settled', String(nextState))
        if (item.notes) fd.set('notes', item.notes)

        await updateInvestment(item.id, fd)
        toast.success(nextState ? 'وضعیت به تسویه شده تغییر یافت.' : 'وضعیت به تسویه نشده تغییر یافت.')
      } catch {
        toast.error('خطا در به‌روزرسانی وضعیت.')
      }
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.work_name.trim() || !form.quantity || !form.date) {
      toast.error('لطفاً همه فیلدهای الزامی را پر کنید.')
      return
    }

    startTransition(async () => {
      const fd = new FormData()
      fd.set('work_name', form.work_name)
      fd.set('quantity', form.quantity)
      fd.set('currency', form.currency)
      fd.set('date', form.date)
      fd.set('is_settled', form.is_settled)
      fd.set('notes', form.notes)

      try {
        if (editItem) {
          await updateInvestment(editItem.id, fd)
          toast.success('سرمایه گذاری ویرایش شد.')
        } else {
          await createInvestment(fd)
          toast.success('سرمایه گذاری ایجاد شد.')
        }
        setModalOpen(false)
      } catch {
        toast.error('خطایی رخ داد. لطفاً دوباره تلاش کنید.')
      }
    })
  }

  const handleDelete = () => {
    if (!deleteItem) return
    startTransition(async () => {
      try {
        await deleteInvestment(deleteItem.id)
        toast.success('سرمایه گذاری حذف شد.')
        setDeleteItem(null)
      } catch {
        toast.error('خطا در حذف. لطفاً دوباره تلاش کنید.')
      }
    })
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: 'var(--text-muted)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <Input
            type="text"
            placeholder="جستجو در نام کار..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pr-10"
          />
        </div>
        <Select value={filterSettled} onChange={e => setFilterSettled(e.target.value as typeof filterSettled)} className="sm:w-40">
          <option value="all">همه</option>
          <option value="done">تسویه شده</option>
          <option value="not_done">تسویه نشده</option>
        </Select>
        <Select value={filterCurrency} onChange={e => setFilterCurrency(e.target.value as typeof filterCurrency)} className="sm:w-28">
          <option value="all">همه ارزها</option>
          <option value="USD">USD</option>
          <option value="TRY">TRY</option>
        </Select>
        <Button onClick={openCreate} variant="primary" className="flex-shrink-0">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          افزودن
        </Button>
      </div>

      {/* Table */}
      <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        {filtered.length === 0 ? (
          <EmptyState message="هیچ موردی در صندوق سرمایه گذاری یافت نشد." />
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    <th className="px-3 py-3 w-10" style={{ background: 'var(--bg-elevated)' }}><SelectAllCheck sel={sel} /></th>
                    {['نام کار', 'تعداد/مقدار', 'ارز', 'تاریخ', 'وضعیت (کلیک برای تغییر)', 'عملیات'].map(h => (
                      <th key={h} className="px-4 py-3 text-xs font-semibold text-right" style={{ color: 'var(--text-muted)', background: 'var(--bg-elevated)' }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item, i) => (
                    <tr key={item.id} style={{ borderBottom: i < filtered.length - 1 ? '1px solid var(--border)' : 'none' }}
                      className="transition-colors hover:bg-[var(--bg-card-hover)]">
                      <td className="px-3 py-3 w-10"><RowCheck sel={sel} id={item.id} /></td>
                      <td className="px-4 py-3">
                        <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{item.work_name}</div>
                        {item.notes && <div className="text-xs mt-0.5 truncate max-w-48" style={{ color: 'var(--text-muted)' }}>{item.notes}</div>}
                      </td>
                      <td className="px-4 py-3 text-sm" style={{ color: 'var(--text-secondary)', direction: 'ltr', textAlign: 'right' }}>
                        {formatCurrency(Number(item.quantity), item.currency)}
                      </td>
                      <td className="px-4 py-3"><Badge variant={item.currency === 'USD' ? 'blue' : 'warning'}>{item.currency}</Badge></td>
                      <td className="px-4 py-3 text-sm" style={{ color: 'var(--text-secondary)' }}>
                        {formatJalaliDisplay(item.date)}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleToggleSettled(item)}
                          disabled={isPending}
                          className="cursor-pointer transition-transform active:scale-95 text-right"
                          title={item.is_settled ? 'کلیک کنید تا به وضعیت تسویه نشده تغییر کند' : 'کلیک کنید تا تسویه شود'}
                        >
                          <Badge variant={item.is_settled ? 'success' : 'warning'}>
                            {item.is_settled ? '✓ تسویه شده' : '○ تسویه نشده'}
                          </Badge>
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg transition-colors" style={{ color: 'var(--text-muted)' }}
                            title="ویرایش"
                            onMouseEnter={e => e.currentTarget.style.color = 'var(--accent-blue-light)'}
                            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button onClick={() => setDeleteItem(item)} className="p-1.5 rounded-lg transition-colors" style={{ color: 'var(--text-muted)' }}
                            title="حذف"
                            onMouseEnter={e => e.currentTarget.style.color = 'var(--accent-red)'}
                            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y" style={{ borderColor: 'var(--border)' }}>
              <div className="px-4 py-2 flex items-center gap-3 text-xs" style={{ color: 'var(--text-muted)', background: 'var(--bg-elevated)' }}><SelectAllCheck sel={sel} /> انتخاب همه</div>
              {filtered.map(item => (
                <div key={item.id} className="p-4 pr-12 relative"><div className="absolute right-3 top-4"><RowCheck sel={sel} id={item.id} /></div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{item.work_name}</div>
                      {item.notes && <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{item.notes}</div>}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleSettled(item)}
                      disabled={isPending}
                    >
                      <Badge variant={item.is_settled ? 'success' : 'warning'}>
                        {item.is_settled ? '✓ تسویه شده' : '○ تسویه نشده'}
                      </Badge>
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      <span>{formatJalaliDisplay(item.date)}</span>
                      <span className="mx-2">·</span>
                      <span>{formatCurrency(Number(item.quantity), item.currency)}</span>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(item)} className="px-3 py-1.5 rounded-lg text-xs" style={{ background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>ویرایش</button>
                      <button onClick={() => setDeleteItem(item)} className="px-3 py-1.5 rounded-lg text-xs" style={{ background: 'color-mix(in srgb, var(--accent-red) 10%, transparent)', color: 'var(--accent-red)', border: '1px solid color-mix(in srgb, var(--accent-red) 20%, transparent)' }}>حذف</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'ویرایش صندوق سرمایه گذاری' : 'افزودن به صندوق سرمایه گذاری'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="نام کار" required id="work_name">
            <Input id="work_name" value={form.work_name} onChange={e => setForm(f => ({ ...f, work_name: e.target.value }))} placeholder="نام کار یا پروژه" required />
          </FormField>

          <FormField label="تعداد / مقدار" required id="quantity">
            <Input id="quantity" type="number" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} placeholder="0" step="any" min="0" required />
          </FormField>

          <FormField label="ارز" required id="currency">
            <Select id="currency" value={form.currency} onChange={e => setForm(f => ({ ...f, currency: e.target.value }))}>
              <option value="USD">دلار (USD)</option>
              <option value="TRY">لیر (TRY)</option>
            </Select>
          </FormField>

          <JalaliDateInput value={form.date} onChange={d => setForm(f => ({ ...f, date: d }))} label="تاریخ" required />

          <FormField label="وضعیت تسویه" required id="is_settled">
            <Select id="is_settled" value={form.is_settled} onChange={e => setForm(f => ({ ...f, is_settled: e.target.value }))}>
              <option value="false">تسویه نشده</option>
              <option value="true">تسویه شده</option>
            </Select>
          </FormField>

          <FormField label="یادداشت" id="notes">
            <Textarea id="notes" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="یادداشت اختیاری..." rows={3} />
          </FormField>

          <div className="flex gap-3 pt-2">
            <Button type="submit" variant="primary" isLoading={isPending} className="flex-1">
              {editItem ? 'ذخیره تغییرات' : 'افزودن'}
            </Button>
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)} className="flex-1">انصراف</Button>
          </div>
        </form>
      </Modal>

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
        title="حذف از صندوق سرمایه گذاری"
        message={`آیا از حذف "${deleteItem?.work_name}" مطمئن هستید؟`}
        isLoading={isPending}
      />
    </div>
  )
}
