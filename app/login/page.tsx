'use client'

import { useActionState } from 'react'
import { loginAction } from '@/app/actions/auth'

const initialState = { error: null as string | null }
const NAVY = '#050550'

const inputCls =
  'w-full rounded-xl px-4 py-3 text-sm outline-none border border-white/10 bg-[#14142b] text-gray-100 placeholder:text-gray-500 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 transition'

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(loginAction, initialState)

  return (
    <div className="min-h-screen flex items-center justify-center p-6 sm:p-12 bg-[#05050f]">
      <div className="w-full max-w-3xl grid md:grid-cols-2 rounded-3xl overflow-hidden shadow-2xl bg-[#0c0c1d] border border-white/10 min-h-[480px]">
        {/* Decorative panel */}
        <div className="relative hidden md:flex items-center p-12 overflow-hidden" style={{ background: NAVY }}>
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 560" preserveAspectRatio="xMidYMid slice" aria-hidden>
            <circle cx="20" cy="30" r="90" fill="#fff" opacity="0.12" />
            <circle cx="20" cy="30" r="60" fill="#fff" opacity="0.1" />
            <circle cx="330" cy="10" r="55" fill="none" stroke="#fff" strokeOpacity="0.2" strokeWidth="16" />
            <circle cx="270" cy="250" r="14" fill="none" stroke="#fff" strokeOpacity="0.25" strokeWidth="6" />
            <circle cx="80" cy="410" r="14" fill="none" stroke="#fff" strokeOpacity="0.25" strokeWidth="6" />
            <circle cx="40" cy="560" r="85" fill="none" stroke="#fff" strokeOpacity="0.2" strokeWidth="18" />
            <circle cx="390" cy="545" r="14" fill="none" stroke="#fff" strokeOpacity="0.25" strokeWidth="6" />
            {[[310, 110], [60, 210], [310, 330], [180, 470], [250, 60]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="2.5" fill="#fff" />
            ))}
            <g stroke="#fff" strokeOpacity="0.4" strokeWidth="1.5">
              {[0, 6, 12, 18, 24].map(o => (
                <line key={o} x1={150 + o} y1="140" x2={170 + o} y2="110" />
              ))}
              {[0, 6, 12, 18].map(o => (
                <line key={o} x1={290 + o} y1="500" x2={305 + o} y2="480" />
              ))}
            </g>
          </svg>
          <div className="relative text-white" dir="rtl">
            <p className="text-3xl font-light mb-2">سلام!</p>
            <p className="text-4xl font-extrabold leading-snug">
              روز خوبی
              <br />
              داشته باشید
            </p>
            <p className="mt-6 text-sm text-white/60">مدیریت مالی شخصی</p>
          </div>
        </div>

        {/* Form */}
        <div className="relative flex flex-col justify-center p-8 sm:p-12" dir="rtl">
          <div className="absolute top-0 left-0 w-20 h-20 rounded-br-full border-b border-r border-white/20 overflow-hidden">
            <div className="absolute top-0 left-0 w-10 h-10 rounded-br-full" style={{ background: NAVY }} />
          </div>
          <h1 className="text-3xl font-semibold text-center mb-8" style={{ color: "#e5e7ff" }}>
            ورود
          </h1>

          <form action={formAction} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-xs text-gray-400 mb-1.5">
                ایمیل
              </label>
              <input
                id="email"
                type="email"
                name="email"
                required
                autoFocus
                autoComplete="email"
                placeholder="example@email.com"
                className={inputCls}
                style={{ direction: 'ltr', textAlign: 'left' }}
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-xs text-gray-400 mb-1.5">
                رمز عبور
              </label>
              <input
                id="password"
                type="password"
                name="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className={inputCls}
                style={{ direction: 'ltr', textAlign: 'left' }}
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer select-none">
              <input type="checkbox" name="remember" defaultChecked className="w-4 h-4 rounded accent-indigo-500" />
              مرا به خاطر بسپار
            </label>

            {state.error && (
              <div className="rounded-xl px-4 py-3 text-sm bg-red-500/10 text-red-400 border border-red-500/30">
                {state.error}
              </div>
            )}

            <div className="flex justify-center pt-2">
              <button
                type="submit"
                disabled={isPending}
                className="min-w-40 rounded-xl py-3 px-8 text-base font-semibold text-white transition active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed hover:opacity-90"
                style={{ background: "#3730a3" }}
              >
                {isPending ? 'در حال ورود...' : 'ورود'}
              </button>
            </div>
          </form>

          <p className="text-center text-xs text-gray-500 mt-10">دسترسی فقط برای مدیر سیستم</p>
        </div>
      </div>
    </div>
  )
}
