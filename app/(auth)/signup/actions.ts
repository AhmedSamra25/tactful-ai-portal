'use server'

import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { hashPassword, createSession } from '@/lib/auth'
import { signupSchema } from '@/lib/schemas'

export async function signupAction(formData: FormData): Promise<void> {
  const raw = {
    name:     formData.get('name'),
    email:    formData.get('email'),
    password: formData.get('password'),
  }

  const result = signupSchema.safeParse(raw)
  if (!result.success) {
    const msg = result.error.issues[0]?.message ?? 'Invalid input'
    redirect(`/signup?error=${encodeURIComponent(msg)}`)
  }

  const { name, email, password } = result.data
  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    redirect('/signup?error=An+account+with+this+email+already+exists')
  }

  const hashed = await hashPassword(password)
  const user   = await prisma.user.create({ data: { name, email, password: hashed } })
  await createSession(user)
  redirect('/dashboard')
}
