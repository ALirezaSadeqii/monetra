const BASES = {
  dark: { '--bg-base': ['#080c14', 8], '--bg-surface': ['#0d1526', 10], '--bg-card': ['#111827', 10], '--bg-card-hover': ['#162033', 14], '--bg-elevated': ['#1a2540', 18], '--border': ['#1e2d4a', 22], '--border-light': ['#243355', 28] },
  light: { '--bg-base': ['#f3f5fb', 6], '--bg-surface': ['#ffffff', 3], '--bg-card': ['#ffffff', 3], '--bg-card-hover': ['#f1f4fb', 9], '--bg-elevated': ['#eaeefa', 14], '--border': ['#dde3f0', 20], '--border-light': ['#c9d2e6', 26] },
} as const

const mix = (a: string, p: number, b: string) => `color-mix(in srgb, ${a} ${p}%, ${b})`

export const DEFAULT_THEME = 'light' as const
export const DEFAULT_PALETTE = { primary: '#059669', secondary: '#065f46' } as const

export function applyTheme() {
  const d = document.documentElement
  let t: 'dark' | 'light' = DEFAULT_THEME
  let pal: { primary?: string; secondary?: string } | null = null
  try {
    t = localStorage.getItem('theme') === 'dark' ? 'dark' : 'light'
    pal = JSON.parse(localStorage.getItem('palette') || 'null')
  } catch { }
  const activePal = pal ?? DEFAULT_PALETTE
  d.dataset.theme = t
    ;['--accent-blue', '--accent-blue-light', '--accent-blue-dim', '--accent-navy', ...Object.keys(BASES.dark)].forEach(k => d.style.removeProperty(k))
  if (activePal.primary) {
    d.style.setProperty('--accent-blue', activePal.primary)
    d.style.setProperty('--accent-blue-light', t === 'light' ? activePal.primary : mix(activePal.primary, 70, '#ffffff'))
    d.style.setProperty('--accent-blue-dim', mix(activePal.primary, t === 'light' ? 18 : 28, t === 'light' ? '#ffffff' : '#111827'))
  }
  if (activePal.secondary) {
    const b = BASES[t]
    for (const [k, [base, pct]] of Object.entries(b)) d.style.setProperty(k, mix(activePal.secondary, pct, base))
    d.style.setProperty('--accent-navy', mix(activePal.secondary, 30, b['--bg-base'][0]))
  }
}