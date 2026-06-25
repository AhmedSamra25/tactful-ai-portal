// External integrations: Gemini AI + Slack webhook.
// Both functions degrade gracefully when env vars are missing — never throw.
import { callGemini } from './gemini'

export interface LeadForNotification {
  id:                string
  companyName:       string
  contactName:       string
  email:             string
  score:             number
  category:          string
  painPoint:         string
  recommendedAction: string
  aiSuggestedEmail?: string | null
}

// Generates a 1-sentence pain-point summary + 2-sentence sales follow-up email.
export async function generateAIFollowUp(painPoint: string): Promise<string | null> {
  if (!painPoint.trim()) return null

  const prompt = `You are a B2B sales assistant for Tactful AI, an enterprise Agentic CX platform.

A prospect described their pain point as: "${painPoint}"

Write exactly:
1. One concise sentence summarizing their challenge.
2. Two sentences of a personalized sales follow-up email suggesting how Tactful AI can help.

Keep it professional, specific, and under 100 words total. Do not use placeholders like [Name].`

  return callGemini(prompt)
}

// Sends a formatted Slack block message for a hot lead.
export async function sendSlackNotification(lead: LeadForNotification): Promise<void> {
  const webhookUrl = process.env.SLACK_WEBHOOK_URL

  if (!webhookUrl) {
    console.warn('[slack] skipped: SLACK_WEBHOOK_URL not set')
    return
  }

  const payload = {
    blocks: [
      {
        type: 'header',
        text: { type: 'plain_text', text: '🔥 Hot Lead Alert — Tactful AI Portal', emoji: true },
      },
      {
        type: 'section',
        fields: [
          { type: 'mrkdwn', text: `*Company:*\n${lead.companyName}` },
          { type: 'mrkdwn', text: `*Contact:*\n${lead.contactName}` },
          { type: 'mrkdwn', text: `*Email:*\n${lead.email}` },
          { type: 'mrkdwn', text: `*Score:*\n${lead.score}/100 — ${lead.category}` },
        ],
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*Pain Point:*\n${lead.painPoint || '_Not provided_'}\n\n*Recommended Action:*\n${lead.recommendedAction}`,
        },
      },
      lead.aiSuggestedEmail
        ? {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `*AI Suggested Follow-up:*\n${lead.aiSuggestedEmail}`,
            },
          }
        : null,
      {
        type: 'divider',
      },
      {
        type: 'context',
        elements: [
          { type: 'mrkdwn', text: `Lead ID: \`${lead.id}\` • Action required within 24 hours` },
        ],
      },
    ].filter(Boolean),
  }

  try {
    const res = await fetch(webhookUrl, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload),
    })

    if (!res.ok) {
      console.warn(`[slack] webhook error ${res.status}`)
    }
  } catch (err) {
    console.warn('[slack] fetch failed:', err)
  }
}
