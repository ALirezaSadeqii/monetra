interface AppLogoProps {
  size?: number
  className?: string
}

export function AppLogo({ size = 40, className = '' }: AppLogoProps) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src="/logo.png"
      alt="لوگوی مدیریت همراه دانشجو"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`object-cover rounded-xl bg-white ${className}`}
    />
  )
}
