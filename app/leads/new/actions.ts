'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createLeadCore } from '@/lib/leads'

export async function createLeadAction(formData: FormData) {
  const raw = Object.fromEntries(formData.entries())
  await createLeadCore(raw)
  revalidatePath('/dashboard')
  redirect('/dashboard?created=1')
}
