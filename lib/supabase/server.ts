import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient(opts?: { remember?: boolean }) {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            const remember = opts?.remember ?? cookieStore.get('remember')?.value !== '0'
            cookiesToSet.forEach(({ name, value, options }) => {
              // "Remember me" off => session cookies that end when the browser closes
              const o = remember || !value ? options : { ...options, maxAge: undefined, expires: undefined }
              cookieStore.set(name, value, o)
            })
          } catch {
            // Server Component — cookies can't be set here, middleware handles refresh
          }
        },
      },
    }
  )
}
