interface AppLogoProps {
  size?: number
  className?: string
}

export function AppLogo({ size = 40, className = '' }: AppLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="لوگوی مدیریت همراه دانشجو"
    >
      <defs>
        <linearGradient id="appLogoBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3b2259" />
          <stop offset="55%" stopColor="#7c4480" />
          <stop offset="100%" stopColor="#f299a8" />
        </linearGradient>
        <linearGradient id="appLogoAccent" x1="18" y1="36" x2="48" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffd3c4" />
          <stop offset="100%" stopColor="#ffffff" />
        </linearGradient>
      </defs>

      {/* Rounded badge */}
      <rect width="64" height="64" rx="16" fill="url(#appLogoBg)" />
      <rect
        x="1.5"
        y="1.5"
        width="61"
        height="61"
        rx="14.5"
        stroke="white"
        strokeOpacity="0.2"
        strokeWidth="1.5"
      />

      {/* Graduation cap (دانشجو) */}
      <path
        d="M32 14L12 23.5L32 33L52 23.5L32 14Z"
        fill="white"
      />
      <path
        d="M20 28.5V36.5C20 39.2 25.4 42 32 42C38.6 42 44 39.2 44 36.5V28.5L32 34.2L20 28.5Z"
        fill="white"
        fillOpacity="0.88"
      />
      {/* Tassel */}
      <path
        d="M49 25V35.5"
        stroke="#ffd6c9"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="49" cy="37" r="2.3" fill="#ffd6c9" />

      {/* Rising companion / finance curve beneath */}
      <path
        d="M17 48.5C22.5 46 27 49.5 33 47.5C38.5 45.7 42.5 43.2 47 41"
        stroke="url(#appLogoAccent)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M42.5 40.5L47.5 40.7L45.5 45.2"
        stroke="url(#appLogoAccent)"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
