'use server'

import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { verifyPassword, createSession } from '@/lib/auth'
import { loginSchema } from '@/lib/schemas'

export async function loginAction(formData: FormData): Promise<void> {
  const raw = {
    email:    formData.get('email'),
    password: formData.get('password'),
  }

  const result = loginSchema.safeParse(raw)
  if (!result.success) {
    redirect('/login?error=Invalid+credentials')
  }

  const { email, password } = result.data
  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) redirect('/login?error=Invalid+credentials')

  const valid = await verifyPassword(password, user!.password)
  if (!valid) redirect('/login?error=Invalid+credentials')

  await createSession(user!)
  redirect('/dashboard')
}
