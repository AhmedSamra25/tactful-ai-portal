'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { statusUpdateSchema } from '@/lib/schemas'
import { destroySession } from '@/lib/auth'
import { redirect } from 'next/navigation'

export async function updateLeadStatus(formData: FormData) {
  const raw = {
    id:     formData.get('id'),
    status: formData.get('status'),
  }

  const { id, status } = statusUpdateSchema.parse(raw)
  await prisma.lead.update({ where: { id }, data: { status } })
  revalidatePath('/dashboard')
}

export async function logoutAction() {
  await destroySession()
  redirect('/login')
}
