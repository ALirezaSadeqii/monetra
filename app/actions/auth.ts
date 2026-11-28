'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'

export async function loginAction(prevState: { error: string | null }, formData: FormData) {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')

  if (!email || !password || email.length > 254 || password.length > 128) {
    return { error: 'ایمیل و رمز عبور الزامی است.' }
  }

  const remember = formData.get('remember') === 'on'
  const supabase = await createClient({ remember })
  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    return { error: 'ایمیل یا رمز عبور اشتباه است.' }
  }

  const store = await cookies()
  store.set('remember', remember ? '1' : '0', {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/',
    ...(remember ? { maxAge: 60 * 60 * 24 * 365 } : {}),
  })

  redirect('/dashboard')
}

export async function logoutAction() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

export async function getUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return user
}
