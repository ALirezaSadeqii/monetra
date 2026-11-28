'use client'

import { useCallback, useMemo, useState } from 'react'

export function useSelection(ids: string[]) {
  const [raw, setRaw] = useState<Set<string>>(new Set())
  // only keep ids that still exist (after delete / filter)
  const selected = useMemo(() => new Set(ids.filter(id => raw.has(id))), [ids, raw])
  const toggle = useCallback((id: string) => setRaw(prev => {
    const n = new Set(prev)
    if (n.has(id)) n.delete(id); else n.add(id)
    return n
  }), [])
  const allSelected = ids.length > 0 && selected.size === ids.length
  const toggleAll = useCallback(() => setRaw(allSelected ? new Set() : new Set(ids)), [allSelected, ids])
  const clear = useCallback(() => setRaw(new Set()), [])
  return { selected, toggle, toggleAll, clear, allSelected, total: ids.length }
}
export type Selection = ReturnType<typeof useSelection>

const box = 'w-5 h-5 rounded cursor-pointer accent-[var(--accent-blue)]'

export function RowCheck({ sel, id }: { sel: Selection; id: string }) {
  return <input type="checkbox" className={box} checked={sel.selected.has(id)} onChange={() => sel.toggle(id)} aria-label="انتخاب" />
}

export function SelectAllCheck({ sel }: { sel: Selection }) {
  return <input type="checkbox" className={box} checked={sel.allSelected} onChange={sel.toggleAll} aria-label="انتخاب همه" />
}

export function SelectBar({ sel, onDelete }: { sel: Selection; onDelete: () => void }) {
  if (sel.selected.size === 0) return null
  return (
    <div
      className="fixed z-40 left-3 right-3 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:w-auto flex items-center justify-between gap-3 rounded-2xl px-4 py-3 shadow-2xl"
      style={{ bottom: 'calc(0.75rem + env(safe-area-inset-bottom))', background: 'var(--bg-card)', border: '1px solid var(--border-light)' }}
    >
      <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{sel.selected.size} مورد انتخاب شد</span>
      <div className="flex items-center gap-2">
        <button onClick={sel.toggleAll} className="px-3 rounded-xl text-sm" style={{ background: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}>
          {sel.allSelected ? 'لغو همه' : 'انتخاب همه'}
        </button>
        <button onClick={sel.clear} className="px-3 rounded-xl text-sm" style={{ background: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}>انصراف</button>
        <button onClick={onDelete} className="px-4 rounded-xl text-sm font-semibold text-white" style={{ background: 'var(--accent-red)' }}>حذف</button>
      </div>
    </div>
  )
}
