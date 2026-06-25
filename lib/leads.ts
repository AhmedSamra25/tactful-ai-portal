// Shared lead creation core — used by both the server action and API route.
// Synchronous path: validate → score → create.
// Fire-and-forget via after(): AI follow-up + Slack.
import { after } from 'next/server'
import { prisma } from './prisma'
import { leadInputSchema } from './schemas'
import { calculateLeadScore } from './scoring'
import { generateAIFollowUp, sendSlackNotification } from './integrations'
import type { Lead } from '@prisma/client'

export async function createLeadCore(raw: unknown): Promise<Lead> {
  const data = leadInputSchema.parse(raw)
  const { score, category, recommendedAction } = calculateLeadScore(data)

  const lead = await prisma.lead.create({
    data: { ...data, score, category, recommendedAction, status: 'New' },
  })

  // Non-blocking post-response work — keeps form submit instant
  after(async () => {
    const aiEmail = await generateAIFollowUp(lead.painPoint)
    if (aiEmail) {
      await prisma.lead.update({
        where: { id: lead.id },
        data:  { aiSuggestedEmail: aiEmail },
      })
    }

    if (lead.category === 'Hot') {
      await sendSlackNotification({
        ...lead,
        aiSuggestedEmail: aiEmail,
      })
    }
  })

  return lead
}
