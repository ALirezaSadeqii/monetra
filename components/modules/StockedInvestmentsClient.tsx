'use client'

import { useState, useTransition, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { useSelection, SelectBar, RowCheck, SelectAllCheck } from '@/components/ui/BulkSelect'
import { Modal } from '@/components/ui/Modal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Badge } from '@/components/ui/Badge'
import { Button, Input, Select, FormField, Textarea } from '@/components/ui/FormElements'
import { JalaliDateInput } from '@/components/ui/JalaliDateInput'
import { EmptyState } from '@/components/ui/LoadingStates'
import { formatJalaliDisplay, todayGregorian } from '@/lib/date'
import { formatCurrency } from '@/lib/currency'
import { createStockedInvestment, updateStockedInvestment, deleteStockedInvestment } from '@/app/actions/stocked-investments'
import type { StockedInvestment } from '@/lib/types'

interface Props { data: StockedInvestment[] }

type FormData = {
  job_name: string; price: string; currency: string; date: string; is_released: string; notes: string
}

function defaultForm(): FormData {
  return { job_name: '', price: '', currency: 'USD', date: todayGregorian(), is_released: 'false', notes: '' }
}

export function StockedInvestmentsClient({ data }: Props) {
  const router = useRouter()
  const [items, setItems] = useState<StockedInvestment[]>(data)
  const [modalOpen, setModalOpen] = useState(false)
  const [editItem, setEditItem] = useState<StockedInvestment | null>(null)
  const [deleteItem, setDeleteItem] = useState<StockedInvestment | null>(null)
  const [form, setForm] = useState<FormData>(defaultForm())
  const [search, setSearch] = useState('')
  const [filterReleased, setFilterReleased] = useState<'all' | 'released' | 'not_released'>('all')
  const [filterCurrency, setFilterCurrency] = useState<'all' | 'USD' | 'TRY'>('all')
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    setItems(data)
  }, [data])

  const filtered = items.filter(item => {
    const matchSearch = !search || item.job_name.toLowerCase().includes(search.toLowerCase())
    const matchReleased =
      filterReleased === 'all' ||
      (filterReleased === 'released' && item.is_released) ||
      (filterReleased === 'not_released' && !item.is_released)
    const matchCurrency = filterCurrency === 'all' || item.currency === filterCurrency
    return matchSearch && matchReleased && matchCurrency
  })

  const sel = useSelection(filtered.map(i => i.id))
  const [bulkOpen, setBulkOpen] = useState(false)
  const handleBulkDelete = () => {
    const list = [...sel.selected]
    startTransition(async () => {
      try {
        const results = await Promise.all(list.map(id => deleteStockedInvestment(id)))
        const failed = results.filter(r => r.error).length
        if (failed) toast.error(`${failed} مورد حذف نشد.`)
        else toast.success(`${list.length} مورد حذف شد.`)
        sel.clear()
        setBulkOpen(false)
      } catch { toast.error('خطا در حذف گروهی.') }
    })
  }

  const openCreate = () => { setEditItem(null); setForm(defaultForm()); setModalOpen(true) }
  const openEdit = (item: StockedInvestment) => {
    setEditItem(item)
    setForm({ job_name: item.job_name, price: String(item.price), currency: item.currency, date: item.date, is_released: String(item.is_released), notes: item.notes || '' })
    setModalOpen(true)
  }

  const handleToggleReleased = (item: StockedInvestment) => {
    startTransition(async () => {
      try {
        const nextState = !item.is_released
        const { error } = await updateStockedInvestment(item.id, {
          job_name: item.job_name,
          price: Number(item.price),
          currency: item.currency,
          date: item.date,
          is_released: nextState,
          notes: item.notes || undefined,
        })
        if (error) { toast.error(error); return }
        toast.success(nextState ? 'سرمایه آزاد شد و به صندوق جاری اضافه شد.' : 'سرمایه از وضعیت آزادشده خارج شد.')
      } catch {
        toast.error('خطا در تغییر وضعیت.')
      }
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.job_name.trim() || !form.price || !form.date) {
      toast.error('لطفاً همه فیلدهای الزامی را پر کنید.')
      return
    }

    startTransition(async () => {
      const payload = {
        job_name: form.job_name,
        price: parseFloat(form.price),
        currency: form.currency,
        date: form.date,
        is_released: form.is_released === 'true',
        notes: form.notes || undefined,
      }
      try {
        if (editItem) {
          const { error } = await updateStockedInvestment(editItem.id, payload)
          if (error) { toast.error(error); return }
          toast.success('سرمایه stock شده ویرایش شد.')
        } else {
          const { error } = await createStockedInvestment(payload)
          if (error) { toast.error(error); return }
          toast.success('سرمایه stock شده ایجاد شد.')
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
        const { error } = await deleteStockedInvestment(deleteItem.id)
        if (error) { toast.error(error); return }
        toast.success('سرمایه stock شده حذف شد.')
        setDeleteItem(null)
      } catch {
        toast.error('خطا در حذف. لطفاً دوباره تلاش کنید.')
      }
    })
  }

  // USD total first
  const usdTotal = filtered.filter(i => i.currency === 'USD' && i.is_released).reduce((s, i) => s + Number(i.price), 0)
  const tryTotal = filtered.filter(i => i.currency === 'TRY' && i.is_released).reduce((s, i) => s + Number(i.price), 0)

  return (
    <div className="space-y-4">
      {/* Stats (USD First) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="rounded-xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>آزادشده (دلار)</div>
          <div className="text-lg font-bold" style={{ color: 'var(--accent-green)' }}>{formatCurrency(usdTotal, 'USD')}</div>
        </div>
        <div className="rounded-xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>آزادشده (لیر)</div>
          <div className="text-lg font-bold" style={{ color: 'var(--accent-blue-light)' }}>{formatCurrency(tryTotal, 'TRY')}</div>
        </div>
        <div className="col-span-2 sm:col-span-1 rounded-xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>کل رکوردها</div>
          <div className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{filtered.length}</div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: 'var(--text-muted)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <Input type="text" placeholder="جستجو..." value={search} onChange={e => setSearch(e.target.value)} className="pr-10" />
        </div>
        <Select value={filterReleased} onChange={e => setFilterReleased(e.target.value as typeof filterReleased)} className="sm:w-36">
          <option value="all">همه</option>
          <option value="released">آزادشده</option>
          <option value="not_released">در جریان</option>
        </Select>
        <Select value={filterCurrency} onChange={e => setFilterCurrency(e.target.value as typeof filterCurrency)} className="sm:w-28">
          <option value="all">همه ارزها</option>
          <option value="USD">دلار ($)</option>
          <option value="TRY">لیر (₺)</option>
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
        {filtered.length === 0 ? <EmptyState message="هیچ سرمایه stock شده‌ای یافت نشد." /> : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    <th className="px-3 py-3 w-10" style={{ background: 'var(--bg-elevated)' }}><SelectAllCheck sel={sel} /></th>
                    {['نام شغل', 'مبلغ', 'ارز', 'تاریخ', 'وضعیت (کلیک برای تغییر)', 'عملیات'].map(h => (
                      <th key={h} className="px-4 py-3 text-xs font-semibold text-right" style={{ color: 'var(--text-muted)', background: 'var(--bg-elevated)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item, i) => (
                    <tr key={item.id} style={{ borderBottom: i < filtered.length - 1 ? '1px solid var(--border)' : 'none' }} className="hover:bg-[var(--bg-card-hover)] transition-colors">
                      <td className="px-3 py-3 w-10"><RowCheck sel={sel} id={item.id} /></td>
                      <td className="px-4 py-3">
                        <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{item.job_name}</div>
                        {item.notes && <div className="text-xs mt-0.5 truncate max-w-48" style={{ color: 'var(--text-muted)' }}>{item.notes}</div>}
                      </td>
                      <td className="px-4 py-3 text-sm font-mono" style={{ color: item.is_released ? 'var(--accent-green)' : 'var(--text-secondary)', direction: 'ltr', textAlign: 'right' }}>
                        {Number(item.price).toLocaleString('en-US')}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={item.currency === 'USD' ? 'blue' : 'warning'}>{item.currency}</Badge>
                      </td>
                      <td className="px-4 py-3 text-sm" style={{ color: 'var(--text-secondary)' }}>{formatJalaliDisplay(item.date)}</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleToggleReleased(item)}
                          disabled={isPending}
                          className="cursor-pointer transition-transform active:scale-95 text-right"
                          title={item.is_released ? 'کلیک کنید تا به وضعیت در جریان بازگردد' : 'کلیک کنید تا آزاد شود و به صندوق جاری اضافه گردد'}
                        >
                          <Badge variant={item.is_released ? 'success' : 'neutral'}>
                            {item.is_released ? '✓ آزادشده' : '○ در جریان'}
                          </Badge>
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg" style={{ color: 'var(--text-muted)' }}
                            onMouseEnter={e => e.currentTarget.style.color = 'var(--accent-blue-light)'}
                            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                            title="ویرایش">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                          </button>
                          <button onClick={() => setDeleteItem(item)} className="p-1.5 rounded-lg" style={{ color: 'var(--text-muted)' }}
                            onMouseEnter={e => e.currentTarget.style.color = 'var(--accent-red)'}
                            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                            title="حذف">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y" style={{ borderColor: 'var(--border)' }}>
              <div className="px-4 py-2 flex items-center gap-3 text-xs" style={{ color: 'var(--text-muted)', background: 'var(--bg-elevated)' }}><SelectAllCheck sel={sel} /> انتخاب همه</div>
              {filtered.map(item => (
                <div key={item.id} className="p-4 pr-12 relative"><div className="absolute right-3 top-4"><RowCheck sel={sel} id={item.id} /></div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{item.job_name}</div>
                      <div className="text-sm font-bold mt-0.5" style={{ color: item.is_released ? 'var(--accent-green)' : 'var(--text-secondary)' }}>
                        {formatCurrency(Number(item.price), item.currency as 'TRY' | 'USD')}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleReleased(item)}
                      disabled={isPending}
                    >
                      <Badge variant={item.is_released ? 'success' : 'neutral'}>
                        {item.is_released ? '✓ آزادشده' : '○ در جریان'}
                      </Badge>
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{formatJalaliDisplay(item.date)}</div>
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

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'ویرایش سرمایه stock شده' : 'افزودن سرمایه stock شده'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="نام شغل" required id="job_name">
            <Input id="job_name" value={form.job_name} onChange={e => setForm(f => ({ ...f, job_name: e.target.value }))} placeholder="نام شغل یا پروژه" required />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="مبلغ" required id="price">
              <Input id="price" type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="0" step="any" min="0" required />
            </FormField>
            <FormField label="ارز" required id="currency">
              <Select id="currency" value={form.currency} onChange={e => setForm(f => ({ ...f, currency: e.target.value }))}>
                <option value="USD">دلار آمریکا ($)</option>
                <option value="TRY">لیر ترکیه (₺)</option>
              </Select>
            </FormField>
          </div>
          <JalaliDateInput value={form.date} onChange={d => setForm(f => ({ ...f, date: d }))} label="تاریخ" required />
          <FormField label="وضعیت" required id="is_released">
            <Select id="is_released" value={form.is_released} onChange={e => setForm(f => ({ ...f, is_released: e.target.value }))}>
              <option value="false">در جریان (بدون تأثیر مالی)</option>
              <option value="true">آزادشده (به صندوق جاری اضافه می‌شود)</option>
            </Select>
          </FormField>
          <FormField label="یادداشت" id="notes">
            <Textarea id="notes" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="یادداشت اختیاری..." rows={3} />
          </FormField>
          {form.is_released === 'true' && (
            <div className="rounded-xl p-3 text-sm" style={{ background: 'color-mix(in srgb, var(--accent-green) 10%, transparent)', color: 'var(--accent-green)', border: '1px solid color-mix(in srgb, var(--accent-green) 20%, transparent)' }}>
              ✓ این مبلغ به عنوان تراکنش دریافتی به صندوق جاری اضافه خواهد شد.
            </div>
          )}
          <div className="flex gap-3 pt-2">
            <Button type="submit" variant="primary" isLoading={isPending} className="flex-1">{editItem ? 'ذخیره' : 'افزودن'}</Button>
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
        isOpen={!!deleteItem} onClose={() => setDeleteItem(null)} onConfirm={handleDelete}
        title="حذف سرمایه stock شده"
        message={`آیا از حذف "${deleteItem?.job_name}" مطمئن هستید؟${deleteItem?.is_released ? ' این مبلغ از صندوق جاری کسر خواهد شد.' : ''}`}
        isLoading={isPending}
      />
    </div>
  )
}
