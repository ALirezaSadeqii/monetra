'use client'

import { useActionState, useState } from 'react'
import { Mail, Lock, Eye, EyeOff } from 'lucide-react'
import { loginAction } from '@/app/actions/auth'
import { AppLogo } from '@/components/ui/AppLogo'

const initialState = { error: null as string | null }

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(loginAction, initialState)
  const [showPassword, setShowPassword] = useState(false)

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden flex items-center justify-center p-4 sm:p-6"
      style={{
        background: 'linear-gradient(180deg, #3c2257 0%, #5c3269 38%, #8f4e7d 72%, #c2788f 100%)',
      }}
    >
      {/* Full-screen Twilight Desert Dunes Background */}
      <svg
        className="pointer-events-none fixed inset-0 w-full h-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bgSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3c2257" />
            <stop offset="42%" stopColor="#65376e" />
            <stop offset="76%" stopColor="#a05a84" />
            <stop offset="100%" stopColor="#cc8396" />
          </linearGradient>
          <linearGradient id="bgDuneLit" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f3b6ad" />
            <stop offset="100%" stopColor="#c47892" />
          </linearGradient>
          <linearGradient id="bgDuneDark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4c2c66" />
            <stop offset="100%" stopColor="#311a49" />
          </linearGradient>
          <linearGradient id="bgShooting" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="100%" stopColor="#ffdbe2" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        <rect width="1440" height="900" fill="url(#bgSky)" />

        {/* Stars */}
        {[
          [110, 95, 1.8], [240, 180, 1.4], [320, 70, 2], [430, 150, 1.3],
          [590, 60, 1.6], [850, 85, 1.8], [1020, 130, 1.5], [1160, 75, 2],
          [1290, 190, 1.4], [1360, 110, 1.7], [170, 310, 1.5], [290, 260, 1.2],
          [1110, 240, 1.5], [1250, 330, 1.3], [70, 220, 1.4], [1390, 270, 1.6],
          [940, 210, 1.2], [490, 250, 1.3],
        ].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill="#fff5f7" opacity="0.7" />
        ))}

        {/* Shooting stars */}
        <line x1="255" y1="430" x2="170" y2="515" stroke="url(#bgShooting)" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="1205" y1="305" x2="1115" y2="395" stroke="url(#bgShooting)" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="1080" y1="145" x2="1040" y2="185" stroke="url(#bgShooting)" strokeWidth="1.2" strokeLinecap="round" />

        {/* Distant dark horizon dunes */}
        <path d="M0 730 Q260 660 540 725 T1120 715 T1440 685 L1440 900 L0 900 Z" fill="#472860" />

        {/* Left foreground dune */}
        <path d="M-40 900 L215 620 C245 595 275 615 340 715 L470 900 Z" fill="url(#bgDuneDark)" />
        <path d="M215 620 C230 612 248 625 275 668 L415 900 L248 900 C222 835 190 735 215 620 Z" fill="url(#bgDuneLit)" />
        <path d="M-20 900 L145 770 C180 748 220 780 280 900 Z" fill="#3a2054" />

        {/* Right foreground dune */}
        <path d="M890 900 L1085 615 C1115 585 1150 610 1245 735 L1480 900 Z" fill="url(#bgDuneDark)" />
        <path d="M1085 615 C1112 608 1148 632 1210 705 L1440 900 L1145 900 C1105 820 1075 725 1085 615 Z" fill="url(#bgDuneLit)" />
        <path d="M1190 900 L1355 760 C1390 738 1425 765 1470 900 Z" fill="#3b2156" />
      </svg>

      {/* Main Login Card */}
      <div className="relative z-10 w-full max-w-[390px] rounded-2xl overflow-hidden shadow-[0_28px_70px_-10px_rgba(22,8,38,0.65)] bg-[#f8f7fa]">
        {/* Top Illustration Header */}
        <div className="relative h-[225px] w-full overflow-hidden">
          <svg
            className="w-full h-full block"
            viewBox="0 0 390 225"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="cardSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3c2257" />
                <stop offset="52%" stopColor="#774278" />
                <stop offset="100%" stopColor="#ba6c8d" />
              </linearGradient>
              <linearGradient id="cardMoon" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fde0cb" />
                <stop offset="55%" stopColor="#e79aa6" />
                <stop offset="100%" stopColor="#94527e" stopOpacity="0.6" />
              </linearGradient>
              <linearGradient id="cardDuneLit" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f5b9ad" />
                <stop offset="100%" stopColor="#c77a94" />
              </linearGradient>
              <linearGradient id="cardDuneDark" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4f2d68" />
                <stop offset="100%" stopColor="#331c4c" />
              </linearGradient>
              <linearGradient id="cardDuneDeep" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#603672" />
                <stop offset="100%" stopColor="#3e2257" />
              </linearGradient>
            </defs>

            <rect width="390" height="225" fill="url(#cardSky)" />

            {/* Stars */}
            {[
              [42, 30, 1.2], [95, 22, 1], [150, 46, 1.3], [215, 25, 1],
              [340, 32, 1.3], [362, 74, 1.1], [68, 86, 1.1], [238, 92, 1],
              [315, 108, 1.2], [118, 112, 1],
            ].map(([cx, cy, r], i) => (
              <circle key={i} cx={cx} cy={cy} r={r} fill="#fff4f6" opacity="0.75" />
            ))}

            {/* Shooting stars */}
            <line x1="184" y1="62" x2="164" y2="82" stroke="#ffdce4" strokeOpacity="0.75" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="336" y1="100" x2="318" y2="118" stroke="#ffdce4" strokeOpacity="0.7" strokeWidth="1.1" strokeLinecap="round" />

            {/* Moon */}
            <circle cx="288" cy="58" r="26" fill="url(#cardMoon)" />

            {/* Back left dune */}
            <path d="M-10 225 L68 134 C78 124 90 130 112 155 L165 225 Z" fill="url(#cardDuneDark)" />
            <path d="M68 134 C76 130 86 138 102 158 L145 225 L64 225 C60 192 59 158 68 134 Z" fill="url(#cardDuneLit)" />

            {/* Back right dune */}
            <path d="M210 225 L292 128 C302 119 314 126 340 156 L400 225 Z" fill="url(#cardDuneDeep)" />
            <path d="M292 128 C302 125 316 136 338 162 L392 225 L314 225 C298 194 286 160 292 128 Z" fill="url(#cardDuneLit)" />

            {/* Center main dune */}
            <path d="M30 225 L176 116 C190 106 205 116 244 156 L325 225 Z" fill="url(#cardDuneDark)" />
            <path d="M176 116 C188 112 204 126 236 158 L314 225 L212 225 C192 192 164 152 176 116 Z" fill="url(#cardDuneLit)" />

            {/* Foreground dark ridge */}
            <path d="M0 225 L82 178 C110 165 142 184 195 225 Z" fill="#462860" />
            <path d="M265 225 L354 176 C374 166 385 174 400 188 L400 225 Z" fill="#4b2c65" />
          </svg>
        </div>

        {/* Bottom Form Section */}
        <div className="px-8 pt-6 pb-8" dir="rtl">
          {/* Brand Logo + Title + Description */}
          <div className="flex items-center gap-3.5 mb-6">
            <AppLogo size={44} className="shrink-0 shadow-md shadow-[#5c3269]/25 rounded-[12px]" />
            <div className="min-w-0">
              <h1 className="text-2xl font-extrabold tracking-tight text-[#27183a] leading-tight">
                ورود
              </h1>
              <p className="text-xs font-medium text-[#7e5888] mt-0.5">
                مدیریت همراه دانشجو
              </p>
            </div>
          </div>

          <form action={formAction} className="space-y-3.5">
            {/* Email Pill Input */}
            <div className="relative flex items-center">
              <Mail className="pointer-events-none absolute right-4 w-4 h-4 text-white/90" />
              <input
                id="email"
                type="email"
                name="email"
                required
                autoFocus
                autoComplete="email"
                placeholder="ایمیل"
                className="w-full rounded-full py-2.5 pr-11 pl-4 text-sm font-medium bg-[#f398a6] text-white placeholder:text-white/85 outline-none focus:ring-2 focus:ring-[#7d4e83]/45 focus:bg-[#ef8c9c] transition"
                style={{ direction: 'ltr', textAlign: 'right' }}
              />
            </div>

            {/* Password Pill Input */}
            <div className="relative flex items-center">
              <Lock className="pointer-events-none absolute right-4 w-4 h-4 text-white/90" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                required
                autoComplete="current-password"
                placeholder="رمز عبور"
                className="w-full rounded-full py-2.5 pr-11 pl-10 text-sm font-medium bg-[#f398a6] text-white placeholder:text-white/85 outline-none focus:ring-2 focus:ring-[#7d4e83]/45 focus:bg-[#ef8c9c] transition"
                style={{ direction: 'ltr', textAlign: 'right' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                aria-label={showPassword ? 'مخفی کردن رمز عبور' : 'نمایش رمز عبور'}
                className="absolute left-3.5 p-1 text-white/85 hover:text-white transition"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Remember Me Toggle Switch */}
            <div className="pt-1 pb-1">
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                <span className="relative inline-flex items-center">
                  <input
                    type="checkbox"
                    name="remember"
                    defaultChecked
                    className="sr-only peer"
                  />
                  <span className="w-9 h-5 rounded-full bg-[#d8cbe0] peer-checked:bg-[#492863] transition-colors duration-200" />
                  <span className="absolute right-0.5 top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 peer-checked:-translate-x-4" />
                </span>
                <span className="text-xs font-medium text-[#5e476e]">
                  مرا به خاطر بسپار
                </span>
              </label>
            </div>

            {state.error && (
              <div className="rounded-xl px-3.5 py-2.5 text-xs font-medium bg-red-50 text-red-600 border border-red-200">
                {state.error}
              </div>
            )}

            {/* Sign In Button */}
            <div className="pt-1">
              <button
                type="submit"
                disabled={isPending}
                className="w-full rounded-lg py-2.5 px-6 text-sm font-bold text-white bg-[#7d4e83] hover:bg-[#6a3f70] shadow-md shadow-[#7d4e83]/25 transition active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isPending ? 'در حال ورود...' : 'ورود'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
