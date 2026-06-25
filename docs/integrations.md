# External Integrations

Both integrations are in `lib/integrations.ts`. Both **degrade gracefully** — if env vars are missing or the external call fails, the lead is still saved, no exception reaches the request handler, and a `console.warn` is logged.

## Gemini AI (`lib/gemini.ts` + `lib/integrations.ts`)

**Purpose:** Generate a 1-sentence pain point summary + 2-sentence personalized sales follow-up email for every new lead.

**When triggered:** Inside `after()` hook in `lib/leads.ts` — runs post-response, non-blocking.

**API details:**
- Endpoint: `POST https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}`
- Model: `GEMINI_MODEL` env var, defaults to `gemini-3.1-flash-lite`
- Request: `{ contents: [{ parts: [{ text: prompt }] }] }`
- Response: `candidates[0].content.parts[0].text`

**Graceful degradation:**
```ts
if (!apiKey) {
  console.warn('[gemini] skipped: GEMINI_API_KEY not set')
  return null
}
// All network/parse errors → console.warn + return null
// Null → aiSuggestedEmail stays null in DB → modal shows "Generating…" fallback
```

**Env vars:**
- `GEMINI_API_KEY` — required for AI emails
- `GEMINI_MODEL` — optional, defaults to `gemini-3.1-flash-lite`

**Testing without a key:**
Set `GEMINI_API_KEY=""` in `.env` → leads still create, console shows `[gemini] skipped`, dashboard shows "Generating…" in the AI Email column.

---

## Slack Webhook (`lib/integrations.ts`)

**Purpose:** Real-time alert to a Slack channel whenever a lead scores as **Hot** (80+).

**When triggered:** Inside `after()` hook in `lib/leads.ts` — only when `lead.category === 'Hot'`.

**Message format:**
```
🔥 Hot Lead Alert — Tactful AI Portal

Company: [name]         Contact: [name]
Email:   [email]        Score:   95/100 — Hot

Pain Point:
[pain point text]

Recommended Action:
Book sales demo within 24 hours

AI Suggested Follow-up:
[AI email text if available]

Lead ID: cmxxx... • Action required within 24 hours
```

**Setup:** In Slack, go to Apps → Incoming Webhooks → Add to channel → copy the URL.

**Env var:** `SLACK_WEBHOOK_URL` — the full `https://hooks.slack.com/services/...` URL.

**Graceful degradation:**
```ts
if (!webhookUrl) {
  console.warn('[slack] skipped: SLACK_WEBHOOK_URL not set')
  return
}
// All network errors → console.warn + silent return
```

**Testing without a webhook:**
Set `SLACK_WEBHOOK_URL=""` in `.env` → Hot leads still create and score, console shows `[slack] skipped`.

---

## Timing

Both integrations run inside Next.js `after()` from `next/server`:
```ts
after(async () => {
  const aiEmail = await generateAIFollowUp(lead.painPoint)
  if (aiEmail) await prisma.lead.update({ ... })
  if (lead.category === 'Hot') await sendSlackNotification({ ...lead, aiSuggestedEmail: aiEmail })
})
```

- `after()` runs after the HTTP response is sent (form redirect has already happened)
- Typical latency: Gemini ~1–3s, Slack ~200–500ms
- The dashboard shows `aiSuggestedEmail` once it's written to the DB (refresh or next navigation)
