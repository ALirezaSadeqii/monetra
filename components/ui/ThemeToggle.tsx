'use client'

import { useState, useSyncExternalStore } from 'react'
import { applyTheme, DEFAULT_PALETTE } from '@/lib/theme'


type Palette = { primary?: string; secondary?: string } | null

function subscribe(cb: () => void) {
  const obs = new MutationObserver(cb)
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => obs.disconnect()
}
const getSnapshot = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')

const PRESETS: { name: string; primary: string; secondary: string }[] = [
  { name: 'آبی', primary: '#2563eb', secondary: '#1e40af' },
  { name: 'بنفش', primary: '#7c3aed', secondary: '#4c1d95' },
  { name: 'سبز', primary: '#059669', secondary: '#065f46' },
  { name: 'نارنجی', primary: '#ea580c', secondary: '#9a3412' },
  { name: 'صورتی', primary: '#db2777', secondary: '#9d174d' },
  { name: 'فیروزه‌ای', primary: '#0891b2', secondary: '#155e75' },
]

function readPalette(): Palette {
  try { return JSON.parse(localStorage.getItem('palette') || 'null') } catch { return null }
}
function savePalette(p: Palette) {
  try { if (p) localStorage.setItem('palette', JSON.stringify(p)); else localStorage.removeItem('palette') } catch {}
  applyTheme()
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, () => 'light')
  const [open, setOpen] = useState(false)
  const [pal, setPal] = useState<Palette>(null)

  const toggle = () => {
    try { localStorage.setItem('theme', theme === 'light' ? 'dark' : 'light') } catch {}
    applyTheme()
  }
  const update = (patch: NonNullable<Palette>) => {
    const next = { ...(pal ?? {}), ...patch }
    setPal(next)
    savePalette(next)
  }
  const reset = () => { setPal(null); savePalette(null) }

  const btn = 'p-2 rounded-xl transition-colors'
  const btnStyle = { color: 'var(--text-secondary)', background: 'var(--bg-elevated)' }

  return (
    <div className="relative flex items-center gap-2">
      <button
        onClick={() => { setPal(readPalette()); setOpen(o => !o) }}
        aria-label="رنگ‌بندی"
        title="انتخاب رنگ اصلی و فرعی"
        className={btn}
        style={btnStyle}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" /></svg>
      </button>
      <button onClick={toggle} aria-label="تغییر تم" title={theme === 'light' ? 'تم تیره' : 'تم روشن'} className={btn} style={btnStyle}>
        {theme === 'light' ? (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
        ) : (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            className="absolute top-full mt-2 left-0 z-50 w-72 rounded-2xl p-4 space-y-4 shadow-2xl"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border-light)' }}
          >
            <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>رنگ‌بندی برنامه</div>

            <div>
              <div className="text-xs mb-2" style={{ color: 'var(--text-muted)' }}>پیشنهادها</div>
              <div className="grid grid-cols-6 gap-2">
                {PRESETS.map(p => (
                  <button
                    key={p.name}
                    title={p.name}
                    onClick={() => update({ primary: p.primary, secondary: p.secondary })}
                    className="h-9 rounded-full border-2"
                    style={{
                      background: `linear-gradient(135deg, ${p.primary} 50%, ${p.secondary} 50%)`,
                      borderColor: (pal?.primary ?? DEFAULT_PALETTE.primary) === p.primary ? 'var(--text-primary)' : 'transparent',
                    }}
                    aria-label={p.name}
                  />
                ))}
              </div>
            </div>

            {([['primary', 'رنگ اصلی (دکمه‌ها و تأکید)', DEFAULT_PALETTE.primary], ['secondary', 'رنگ فرعی (پس‌زمینه و کارت‌ها)', DEFAULT_PALETTE.secondary]] as const).map(([key, label, def]) => (
              <label key={key} className="flex items-center justify-between gap-3 text-sm" style={{ color: 'var(--text-secondary)' }}>
                {label}
                <input
                  type="color"
                  value={pal?.[key] ?? def}
                  onChange={e => update({ [key]: e.target.value })}
                  className="w-10 h-10 p-0 rounded-lg border-0 bg-transparent cursor-pointer"
                  style={{ minHeight: 40 }}
                />
              </label>
            ))}

            <button onClick={reset} className="w-full rounded-xl py-2 text-sm" style={{ background: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}>
              بازگشت به رنگ‌های پیش‌فرض
            </button>
          </div>
        </>
      )}
    </div>
  )
}
