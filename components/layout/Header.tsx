'use client'

import { ThemeToggle } from '@/components/ui/ThemeToggle'

interface HeaderProps {
  title: string
  onMenuClick: () => void
}

const pageTitles: Record<string, string> = {
  '/dashboard': 'داشبورد',
  '/dashboard/investments': 'صندوق سرمایه گذاری',
  '/dashboard/stocked-investments': 'سرمایه stock شده',
  '/dashboard/demands': 'مطالبات',
  '/dashboard/scholarships': 'بورس دانشگاه',
  '/dashboard/withdrawals': 'برداشت ها',
  '/dashboard/current-money': 'صندوق جاری',
  '/dashboard/backup': 'پشتیبان‌گیری',
}

export function Header({ title, onMenuClick }: HeaderProps) {
  return (
    <header
      className="sticky top-0 z-30 flex items-center justify-between px-4 py-3 md:px-6"
      style={{
        background: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border)',
        backdropFilter: 'blur(12px)',
      }}
    >
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-xl transition-colors"
          style={{ color: 'var(--text-secondary)', background: 'var(--bg-elevated)' }}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <h1 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle />
        <div className="hidden sm:flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
          <span className="w-2 h-2 rounded-full inline-block" style={{ background: 'var(--accent-green)' }} />
          آنلاین
        </div>
      </div>
    </header>
  )
}

export { pageTitles }
