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
import { createDemand, updateDemand, deleteDemand } from '@/app/actions/demands'
import type { Demand } from '@/lib/types'

interface Props { data: Demand[]; sectionTitle: string; sectionDesc: string; createLabel: string; settledLabel: string; notSettledLabel: string }

type FormData = { description: string; price: string; currency: string; date: string; is_settled: string; notes: string }

function defaultForm(): FormData {
  return { description: '', price: '', currency: 'USD', date: todayGregorian(), is_settled: 'false', notes: '' }
}

export function DemandsClient({ data, sectionTitle, createLabel, settledLabel, notSettledLabel }: Props) {
  const router = useRouter()
  const [items, setItems] = useState<Demand[]>(data)
  const [modalOpen, setModalOpen] = useState(false)
  const [editItem, setEditItem] = useState<Demand | null>(null)
  const [deleteItem, setDeleteItem] = useState<Demand | null>(null)
  const [form, setForm] = useState<FormData>(defaultForm())
  const [search, setSearch] = useState('')
  const [filterSettled, setFilterSettled] = useState<'all' | 'done' | 'not_done'>('all')
  const [filterCurrency, setFilterCurrency] = useState<'all' | 'USD' | 'TRY'>('all')
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    setItems(data)
  }, [data])

  const filtered = items.filter(item => {
    const matchSearch = !search || item.description.toLowerCase().includes(search.toLowerCase())
    const matchSettled = filterSettled === 'all' || (filterSettled === 'done' && item.is_settled) || (filterSettled === 'not_done' && !item.is_settled)
    const matchCurrency = filterCurrency === 'all' || item.currency === filterCurrency
    return matchSearch && matchSettled && matchCurrency
  })

  const sel = useSelection(filtered.map(i => i.id))
  const [bulkOpen, setBulkOpen] = useState(false)
  const handleBulkDelete = () => {
    const list = [...sel.selected]
    startTransition(async () => {
      try {
        const results = await Promise.all(list.map(id => deleteDemand(id)))
        const failed = results.filter(r => r.error).length
        if (failed) toast.error(`${failed} مورد حذف نشد.`)
        else toast.success(`${list.length} مورد حذف شد.`)
        sel.clear()
        setBulkOpen(false)
      } catch { toast.error('خطا در حذف گروهی.') }
    })
  }

  const openCreate = () => { setEditItem(null); setForm(defaultForm()); setModalOpen(true) }
  const openEdit = (item: Demand) => {
    setEditItem(item)
    setForm({ description: item.description, price: String(item.price), currency: item.currency, date: item.date, is_settled: String(item.is_settled), notes: item.notes || '' })
    setModalOpen(true)
  }

  const handleToggleSettled = (item: Demand) => {
    startTransition(async () => {
      try {
        const nextState = !item.is_settled
        const { error } = await updateDemand(item.id, {
          description: item.description,
          price: Number(item.price),
          currency: item.currency,
          date: item.date,
          is_settled: nextState,
          notes: item.notes || undefined,
        })
        if (error) { toast.error(error); return }
        toast.success(nextState ? 'مطالبه تسویه شد و به صندوق جاری اضافه شد.' : 'مطالبه به وضعیت تسویه نشده بازگشت.')
      } catch {
        toast.error('خطا در تغییر وضعیت.')
      }
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.description.trim() || !form.price || !form.date) { toast.error('لطفاً همه فیلدهای الزامی را پر کنید.'); return }
    startTransition(async () => {
      const payload = { description: form.description, price: parseFloat(form.price), currency: form.currency, date: form.date, is_settled: form.is_settled === 'true', notes: form.notes || undefined }
      try {
        if (editItem) {
          const { error } = await updateDemand(editItem.id, payload)
          if (error) { toast.error(error); return }
          toast.success('مطالبه ویرایش شد.')
        } else {
          const { error } = await createDemand(payload)
          if (error) { toast.error(error); return }
          toast.success('مطالبه ایجاد شد.')
        }
        setModalOpen(false)
      } catch { toast.error('خطایی رخ داد.') }
    })
  }

  const handleDelete = () => {
    if (!deleteItem) return
    startTransition(async () => {
      try {
        const { error } = await deleteDemand(deleteItem.id)
        if (error) { toast.error(error); return }
        toast.success('مطالبه حذف شد.')
        setDeleteItem(null)
      } catch { toast.error('خطا در حذف.') }
    })
  }

  // USD total first
  const usdSettled = filtered.filter(i => i.currency === 'USD' && i.is_settled).reduce((s, i) => s + Number(i.price), 0)
  const trySettled = filtered.filter(i => i.currency === 'TRY' && i.is_settled).reduce((s, i) => s + Number(i.price), 0)
  const usdUnsettled = filtered.filter(i => i.currency === 'USD' && !i.is_settled).reduce((s, i) => s + Number(i.price), 0)
  const tryUnsettled = filtered.filter(i => i.currency === 'TRY' && !i.is_settled).reduce((s, i) => s + Number(i.price), 0)

  return (
    <div className="space-y-4">
      {/* Stats (USD First) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="rounded-xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>{settledLabel} (دلار)</div>
          <div className="text-lg font-bold" style={{ color: 'var(--accent-green)' }}>{formatCurrency(usdSettled, 'USD')}</div>
        </div>
        <div className="rounded-xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>{settledLabel} (لیر)</div>
          <div className="text-lg font-bold" style={{ color: 'var(--accent-blue-light)' }}>{formatCurrency(trySettled, 'TRY')}</div>
        </div>
        <div className="rounded-xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>{notSettledLabel} (دلار)</div>
          <div className="text-lg font-bold" style={{ color: 'var(--accent-gold)' }}>{formatCurrency(usdUnsettled, 'USD')}</div>
        </div>
        <div className="rounded-xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>{notSettledLabel} (لیر)</div>
          <div className="text-lg font-bold" style={{ color: 'var(--accent-gold)' }}>{formatCurrency(tryUnsettled, 'TRY')}</div>
        </div>
        <div className="col-span-2 sm:col-span-1 rounded-xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>کل رکوردها</div>
          <div className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{filtered.length}</div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: 'var(--text-muted)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          <Input type="text" placeholder="جستجو..." value={search} onChange={e => setSearch(e.target.value)} className="pr-10" />
        </div>
        <Select value={filterSettled} onChange={e => setFilterSettled(e.target.value as typeof filterSettled)} className="sm:w-36">
          <option value="all">همه</option>
          <option value="done">{settledLabel}</option>
          <option value="not_done">{notSettledLabel}</option>
        </Select>
        <Select value={filterCurrency} onChange={e => setFilterCurrency(e.target.value as typeof filterCurrency)} className="sm:w-28">
          <option value="all">همه ارزها</option>
          <option value="USD">دلار ($)</option>
          <option value="TRY">لیر (₺)</option>
        </Select>
        <Button onClick={openCreate} variant="primary" className="flex-shrink-0">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          افزودن
        </Button>
      </div>

      <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        {filtered.length === 0 ? <EmptyState message={`هیچ ${sectionTitle.replace('ها', '')} ای یافت نشد.`} /> : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    <th className="px-3 py-3 w-10" style={{ background: 'var(--bg-elevated)' }}><SelectAllCheck sel={sel} /></th>
                    {['توضیحات', 'مبلغ', 'ارز', 'تاریخ', 'وضعیت (کلیک برای تغییر)', 'عملیات'].map(h => (
                      <th key={h} className="px-4 py-3 text-xs font-semibold text-right" style={{ color: 'var(--text-muted)', background: 'var(--bg-elevated)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item, i) => (
                    <tr key={item.id} style={{ borderBottom: i < filtered.length - 1 ? '1px solid var(--border)' : 'none' }} className="hover:bg-[var(--bg-card-hover)] transition-colors">
                      <td className="px-3 py-3 w-10"><RowCheck sel={sel} id={item.id} /></td>
                      <td className="px-4 py-3">
                        <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{item.description}</div>
                        {item.notes && <div className="text-xs mt-0.5 truncate max-w-48" style={{ color: 'var(--text-muted)' }}>{item.notes}</div>}
                      </td>
                      <td className="px-4 py-3 text-sm font-mono" style={{ color: item.is_settled ? 'var(--accent-green)' : 'var(--text-secondary)', direction: 'ltr', textAlign: 'right' }}>{Number(item.price).toLocaleString('en-US')}</td>
                      <td className="px-4 py-3"><Badge variant={item.currency === 'USD' ? 'blue' : 'warning'}>{item.currency}</Badge></td>
                      <td className="px-4 py-3 text-sm" style={{ color: 'var(--text-secondary)' }}>{formatJalaliDisplay(item.date)}</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleToggleSettled(item)}
                          disabled={isPending}
                          className="cursor-pointer transition-transform active:scale-95 text-right"
                          title={item.is_settled ? 'کلیک کنید تا به وضعیت تسویه نشده بازگردد' : 'کلیک کنید تا تسویه شود و به صندوق جاری اضافه گردد'}
                        >
                          <Badge variant={item.is_settled ? 'success' : 'neutral'}>
                            {item.is_settled ? `✓ ${settledLabel}` : `○ ${notSettledLabel}`}
                          </Badge>
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg" style={{ color: 'var(--text-muted)' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--accent-blue-light)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'} title="ویرایش">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                          </button>
                          <button onClick={() => setDeleteItem(item)} className="p-1.5 rounded-lg" style={{ color: 'var(--text-muted)' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--accent-red)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'} title="حذف">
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
                      <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{item.description}</div>
                      <div className="text-sm font-bold mt-0.5" style={{ color: item.is_settled ? 'var(--accent-green)' : 'var(--text-secondary)' }}>{formatCurrency(Number(item.price), item.currency as 'TRY' | 'USD')}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleSettled(item)}
                      disabled={isPending}
                    >
                      <Badge variant={item.is_settled ? 'success' : 'neutral'}>{item.is_settled ? settledLabel : notSettledLabel}</Badge>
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

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? `ویرایش ${sectionTitle}` : createLabel}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="توضیحات" required id="description">
            <Input id="description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="توضیحات..." required />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="مبلغ" required id="price">
              <Input id="price" type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="0" step="any" min="0" required />
            </FormField>
            <FormField label="ارز" required id="currency">
              <Select id="currency" value={form.currency} onChange={e => setForm(f => ({ ...f, currency: e.target.value }))}>
                <option value="USD">دلار ($)</option>
                <option value="TRY">لیر (₺)</option>
              </Select>
            </FormField>
          </div>
          <JalaliDateInput value={form.date} onChange={d => setForm(f => ({ ...f, date: d }))} label="تاریخ" required />
          <FormField label="وضعیت" required id="is_settled">
            <Select id="is_settled" value={form.is_settled} onChange={e => setForm(f => ({ ...f, is_settled: e.target.value }))}>
              <option value="false">{notSettledLabel}</option>
              <option value="true">{settledLabel} (به صندوق جاری اضافه می‌شود)</option>
            </Select>
          </FormField>
          <FormField label="یادداشت" id="notes">
            <Textarea id="notes" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="یادداشت اختیاری..." rows={3} />
          </FormField>
          {form.is_settled === 'true' && (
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
        title={`حذف ${sectionTitle}`}
        message={`آیا از حذف این رکورد مطمئن هستید؟${deleteItem?.is_settled ? ' این مبلغ از صندوق جاری کسر خواهد شد.' : ''}`}
        isLoading={isPending}
      />
    </div>
  )
}
