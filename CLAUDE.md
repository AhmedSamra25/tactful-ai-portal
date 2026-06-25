# Tactful AI — Mini Lead Qualification Portal

Enterprise Agentic CX lead portal: prospects submit demo requests → backend scores them → AI drafts follow-up emails → hot leads fire to Slack → internal team manages pipeline from a dashboard.

---

## ⚠️ Non-negotiable: Node 20 before EVERY command

```bash
source ~/.nvm/nvm.sh && nvm use 20
```

The shell **does not persist state between Bash calls**. The active system Node is v16.20.2 (too old for Next 15 + Prisma). Running npm/npx/prisma without this prefix will fail silently or produce corrupt output. `.nvmrc` = `20`.

---

## Tech stack (pinned)

| Tool | Version | Notes |
|---|---|---|
| Next.js | 15.x | App Router, server actions, `after()` |
| React | 19.x | — |
| TypeScript | strict + noUncheckedIndexedAccess | |
| Tailwind CSS | **3.4.x** (NOT v4) | `tailwind.config.ts` + v3 PostCSS |
| Prisma | 5.x | SQLite, local demo only (v7 requires driver adapter) |
| `jose` | 5.x | Edge-safe JWT (middleware + auth) |
| `bcryptjs` | 2.4.x | Pure-JS password hashing (avoids native build) |
| `zod` | 3.x | Input validation + type derivation |
| `lucide-react` | latest | Icons |

---

## Commands

```bash
# Dev
npm run dev

# Build (checks types + edge graph)
npm run build

# Prisma
source ~/.nvm/nvm.sh && nvm use 20 && npx prisma migrate dev --name <description>
source ~/.nvm/nvm.sh && nvm use 20 && npx prisma generate
source ~/.nvm/nvm.sh && nvm use 20 && npx prisma studio
```

---

## Architecture map

```
app/
  (auth)/login/          → login page + action
  (auth)/signup/         → signup page + action
  dashboard/             → protected: layout + page + actions
  leads/new/             → lead form page + action
  api/leads/             → POST route handler (delegates to createLeadCore)
lib/
  prisma.ts              → singleton client
  jwt.ts                 → signToken / verifyToken (Edge-safe, jose)
  auth.ts                → session create/get/destroy + password helpers
  schemas.ts             → ALL Zod schemas + z.infer types
  scoring.ts             → calculateLeadScore (pure, no deps)
  leads.ts               → createLeadCore (shared create path)
  integrations.ts        → sendSlackNotification + generateAIFollowUp
  gemini.ts              → callGemini fetch wrapper
  i18n.ts                → EN/AR label map
  constants.ts           → CATEGORY_STYLES, STATUS_STYLES, enums
components/
  ui/                    → Button, Field, Input, Select, Badge, BudgetSlider, UrgencySelector
  dashboard/             → StatCard, LeadsTable, StatusDropdown, AIEmailModal
  leads/                 → LeadForm
  LangToggle.tsx
middleware.ts            → JWT presence gate on /dashboard + /leads
```

---

## Core conventions

- **Server components by default.** `'use client'` only for: LeadForm, BudgetSlider, UrgencySelector, LangToggle, StatusDropdown, AIEmailModal.
- **Zod = single source of truth for types.** All schemas in `lib/schemas.ts`. Use `z.infer`, never hand-write duplicate interfaces.
- **No raw hex.** Colors come from Tailwind aliases (`bg-brand`, `text-accent`) or CSS vars. Defined in `app/globals.css` + `tailwind.config.ts` only.
- **Integrations never throw.** Both Gemini + Slack catch all errors and return null/skip when env vars missing.
- **`cookies()` is async** in Next 15 — always `await cookies()`.
- **`after()` from `next/server`** for fire-and-forget post-response work (AI email + Slack).

---

## Brand tokens

| Name | Value | Tailwind | CSS var |
|---|---|---|---|
| brand | `#0f172a` | `bg-brand` / `text-brand` | `var(--brand)` |
| accent | `#10b981` | `bg-accent` / `text-accent` | `var(--accent)` |
| warn | `#f59e0b` | `bg-warn` / `text-warn` | `var(--warn)` |
| bg | `#f8fafc` | `bg-bg` | `var(--bg)` |

**Badge colors live in `lib/constants.ts`** (CATEGORY_STYLES + STATUS_STYLES). Import from there, never re-define.

---

## Domain rules

**Scoring (max 100):**
- Urgency: High +30, Medium +15, Low +5
- Budget: >$50k +30, $10k–$50k +20, <$10k +5
- Company size: >500 +20, 50–500 +15, <50 +5
- painPoint provided: +20
- Hot = 80–100, Warm = 50–79, Cold = 0–49

**Lead status values:** `New | Contacted | Demo Scheduled | Not Qualified | Won | Lost`

**Create-lead side-effect order:**
1. Zod validate
2. `calculateLeadScore`
3. `prisma.lead.create` with status `'New'` ← synchronous, fast path ends here
4. Inside `after()`: `generateAIFollowUp` → save; if Hot → `sendSlackNotification`

---

## Secrets (env vars)

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | ✅ | `file:./prisma/dev.db` |
| `JWT_SECRET` | ✅ | ≥32 chars, random |
| `GEMINI_API_KEY` | optional | Gemini REST calls |
| `GEMINI_MODEL` | optional | default `gemini-3.1-flash-lite` |
| `SLACK_WEBHOOK_URL` | optional | Slack incoming webhook |

**Never commit `.env`.** Ship `.env.example` with placeholders only.
⚠️ The GEMINI_API_KEY shared during planning is in the conversation transcript — **rotate it after the demo.**

---

## Skills

- `.claude/skills/tactful-ui/SKILL.md` — components, brand tokens, server/client rules, RTL
- `.claude/skills/prisma-db/SKILL.md` — Prisma singleton, Zod conventions, migration discipline, schema reference
