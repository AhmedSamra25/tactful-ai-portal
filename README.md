# Tactful AI — Mini Lead Qualification Portal

A **Mini Lead Qualification Portal** built for Tactful AI, an enterprise Agentic CX platform. Prospects submit demo requests through a localized form; the system scores each lead, generates an AI follow-up email, alerts the sales team on Slack for hot leads, and surfaces everything in an internal pipeline dashboard.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS v3.4 (custom brand tokens) |
| Database | SQLite via Prisma v5 |
| Auth | Custom JWT cookie (jose + bcryptjs) |
| AI | Google Gemini REST API |
| Alerts | Slack Incoming Webhooks |
| Icons | Lucide React |

---

## Quick Start

### Prerequisites
- **Node.js 20** (see `.nvmrc`). If using nvm: `nvm use 20`
- npm 10+

### Setup

```bash
# 1. Install dependencies
nvm use 20
npm install

# 2. Set up environment variables
cp .env.example .env
# Edit .env and fill in JWT_SECRET (required), and optionally GEMINI_API_KEY + SLACK_WEBHOOK_URL

# 3. Run the database migration
npx prisma migrate dev --name init

# 4. Start the dev server
npm run dev
# → http://localhost:3000
```

### Environment Variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | SQLite file path: `file:./prisma/dev.db` |
| `JWT_SECRET` | ✅ | Random string ≥32 chars. Generate: `openssl rand -base64 32` |
| `GEMINI_API_KEY` | Optional | Google AI Studio API key. App works without it (AI emails skipped). |
| `GEMINI_MODEL` | Optional | Defaults to `gemini-3.1-flash-lite` |
| `SLACK_WEBHOOK_URL` | Optional | Slack incoming webhook URL. App works without it (alerts skipped). |

> **Security note:** Never commit `.env`. The `.gitignore` already excludes it.

---

## Features

### Lead Submission Form (`/leads/new`)
- All qualification fields: Company, Contact, Email, Size, Industry, Country, Product, Pain Point
- **Growth UX:** Dynamic budget slider ($0–$100k+) with live value display
- **Growth UX:** Urgency selector (Low 🟢 / Medium 🟡 / High 🔴) — visual buttons instead of a dropdown
- **Localization Bonus:** Toggle between English and Arabic — flips layout to RTL, translates all labels (no i18n library, just a React state map)

### AI Lead Scoring (`lib/scoring.ts`)

| Dimension | Points |
|---|---|
| Urgency: High | +30 |
| Urgency: Medium | +15 |
| Urgency: Low | +5 |
| Budget > $50k | +30 |
| Budget $10k–$50k | +20 |
| Budget < $10k | +5 |
| Company size > 500 | +20 |
| Company size 50–500 | +15 |
| Company size < 50 | +5 |
| Pain point provided | +20 |

- **Hot** (80–100): "Book sales demo within 24 hours"
- **Warm** (50–79): "Add to nurture campaign & send product education email"
- **Cold** (0–49): "Request more qualification details"

### Dashboard (`/dashboard`)
- Stats row: Total / Hot / Warm / Cold lead counts
- Scannable table with color-coded Category and Status badges
- Inline status dropdown (server action — no full page reload)
- AI-generated follow-up email modal per lead

### Double Integration (`lib/integrations.ts`)
- **Slack:** Hot leads trigger a formatted block message with Company, Contact, Score, Category, Pain Point, and Recommended Action
- **AI (Gemini):** Every new lead gets a 1-sentence pain point summary + 2-sentence sales follow-up email, generated asynchronously (appears within seconds of submission)
- Both integrations degrade gracefully — if env vars are missing, the lead is still saved and a `console.warn` is logged

---

## Product Decisions (Mini PRD)

### Goal: Reduce Time-to-Touch for Hot Leads

The core insight driving the product design: in B2B SaaS, the gap between a prospect's first signal of interest and a human's first meaningful response is the biggest predictor of conversion. Every hour matters for high-intent prospects.

**How the scoring rubric addresses this:**
- The rubric deliberately over-weights *urgency* and *budget* (60 out of 100 points) because these are the strongest signals of buying intent. A prospect with high urgency + high budget will always appear at the top of the queue, regardless of industry or company size.
- Pain point presence (+20 flat) rewards prospects who have clearly articulated their challenge — these are easier for sales to engage meaningfully and are more likely to convert.
- Company size acts as a tiebreaker (max 20 points), favoring enterprise-scale accounts that align with Tactful's ICP.

**Why fire-and-forget AI/Slack?**
- The form submit is near-instant (< 200ms) because scoring and DB write are synchronous; AI and Slack run via Next.js `after()` post-response hook
- This is honest "Time-to-Touch" optimization: the redirect to the dashboard is fast, and the AI email populates within seconds

**Localization strategy:**
- Arabic/RTL support targets Tactful's core MENA markets (Saudi Arabia, UAE, Egypt, Gulf states)
- Zero i18n library overhead — a typed React state label map is sufficient for a demo-scope localization toggle
- Currency amounts (`$`) are deliberately kept LTR-isolated even in Arabic mode (standard practice in MENA B2B SaaS)

---

## Bonuses Implemented

✅ **English/Arabic Localization Toggle** — top-right button flips form to RTL with translated Arabic labels  
✅ **Growth UX Sliders** — budget slider with live `$X` display; urgency as color-coded button selector  
✅ **Double Integration** — Slack webhook (hot lead alert) + Gemini AI (per-lead follow-up email)

---

## V2 Roadmap

- **WhatsApp outreach automation** via Twilio or Tactful's own omnichannel platform
- **Postgres database** for Vercel/serverless deployment (current SQLite is local-only)
- **Email automation** (SendGrid / Resend) for warm leads entering the nurture campaign
- **Lead assignment** — route hot leads to specific sales reps by territory/product
- **CSV export** for leads matching a filter
- **Real-time dashboard** via Server-Sent Events (leads appear as submitted, no refresh)
- **Lead deduplication** — flag when the same email submits multiple times
- **Analytics view** — conversion rates by industry, country, urgency over time

---

## Project Structure

```
app/
  (auth)/login/        Login page + server action
  (auth)/signup/       Signup page + server action
  dashboard/           Protected layout + pipeline page + server actions
  leads/new/           Lead form page + server action
  api/leads/           POST route handler (curl-testable API)
lib/
  prisma.ts            Singleton PrismaClient
  jwt.ts               Edge-safe JWT (jose) — imported by middleware
  auth.ts              Session create/get/destroy + bcryptjs password helpers
  schemas.ts           All Zod schemas (single source of truth for types)
  scoring.ts           Pure calculateLeadScore function
  leads.ts             createLeadCore — shared create path with after() side effects
  integrations.ts      sendSlackNotification + generateAIFollowUp
  gemini.ts            Gemini REST fetch wrapper
  i18n.ts              EN/AR label map
  constants.ts         Badge color maps, status lists, domain enums
components/
  ui/                  Badge, BudgetSlider, UrgencySelector
  dashboard/           StatCard, LeadsTable, StatusDropdown, AIEmailModal
  leads/               LeadForm
  LangToggle.tsx       Language toggle button
middleware.ts          JWT presence gate for /dashboard + /leads routes
```

---

## Claude Code Usage Notes

The entire portal was built end-to-end using **Claude Code** (claude-sonnet-4-6) as the primary development driver — not just code snippets, but architecture decisions, file scaffolding, debugging, and documentation.

### How Claude Code was used

Claude Code operated as a senior engineer pair: given a detailed product spec, it produced a full implementation plan first (`PLAN.md`), then built every module in order — auth, data layer, scoring, form, dashboard, integrations, and docs — before running a live browser walkthrough to verify correctness.

### Key prompts used

| Prompt intent | What was asked |
|---|---|
| Plan first | "Create a full implementation plan and commit it as PLAN.md. Create reusable skills in `.claude/skills/` before writing any code." |
| Skills before code | "Create the tactful-ui and prisma-db skills so the codebase context stays lean and consistent across modules." |
| Auth module | "Build custom JWT cookie auth using jose + bcryptjs. Protect /dashboard and /leads. Two-layer: middleware (Edge) + getSession() (Node)." |
| Scoring engine | "Pure function. Urgency H/M/L, Budget tiers, Company size tiers, pain point bonus. No external deps." |
| Lead form + i18n | "EN/AR toggle. RTL with Tailwind logical utilities. Budget slider with LTR-isolated currency. UrgencySelector buttons." |
| Integrations | "Gemini REST API for AI follow-up email. Slack Incoming Webhook for hot leads. Both degrade gracefully when env vars missing." |
| Debugging | "Prisma client is throwing 'Module not found @/app/generated/prisma' — diagnose and fix." |

### What Claude generated

- 100% of the application code across ~25 files
- All Zod schemas, Prisma schema, JWT/auth utilities
- The scoring algorithm (`lib/scoring.ts`) — pure, deterministic
- Both integration modules (`lib/gemini.ts`, `lib/integrations.ts`) with graceful degradation
- EN/AR label map (`lib/i18n.ts`) with all Arabic translations
- All UI components: BudgetSlider, UrgencySelector, LeadsTable, AIEmailModal, StatusDropdown, LangToggle
- 6 documentation files in `docs/` plus this README and `PLAN.md`
- `.claude/skills/` files for token-efficient future sessions

### What was provided / directed (not generated)

- The product spec, scoring rubric, and acceptance criteria
- API keys (Gemini, Slack webhook) — added to `.env` manually
- The decision to use Google Gemini over OpenAI
- Port override to 3333 (port 3000 was occupied by another local project)

### Where Claude was useful

- **Architecture decisions**: Proposed two-layer auth (Edge middleware + Node `getSession()`), `after()` for fire-and-forget integrations, and Zod as the single source of truth for types — all sound patterns.
- **Debugging**: Identified the Prisma v7 driver adapter breaking change and proposed the downgrade to v5 independently.
- **EN/AR localization**: Handled RTL edge cases (slider direction, currency LTR isolation, logical Tailwind utilities) without being explicitly told to.
- **Graceful degradation**: Both integrations catch all errors and warn rather than crashing the request — Claude added this proactively.
- **Docs**: Generated all 6 `docs/*.md` files with accurate content matching the implementation.

### Where Claude needed correction / encountered issues

| Issue | What happened | Resolution |
|---|---|---|
| **Tailwind v4 installed** | `create-next-app@15` installs Tailwind v4 by default, which has a different config format | Claude caught this and downgraded to v3.4 with correct postcss config |
| **Prisma v7 breaking change** | v7 generates client to `app/generated/prisma/` with no exports; imports broke | Claude diagnosed the `@/app/generated/prisma` error and downgraded to Prisma v5 |
| **Server action return type** | Auth actions typed as `Promise<{ error: string }>` — not assignable to form action type in Next 15 | Changed to `Promise<void>` + redirect with URL query params for errors |
| **Broken symlink** | Copying `node_modules` with `cp -r` turned `node_modules/.bin/next` into a regular file | Claude identified the broken symlink and re-created it |
| **Node version** | Shell state doesn't persist between Bash calls; `nvm use 20` must prefix every command | Encoded this rule in `CLAUDE.md` as a non-negotiable |

### Where Claude excelled most

The **integration between modules** — Claude kept the `createLeadCore` contract consistent across the server action, the API route, and the `after()` hook without any drift, and maintained Zod as the single type authority throughout all 8 modules built across a multi-hour session.

---

## Commands Reference

```bash
npm run dev         # Start dev server
npm run build       # Production build + type check
npm run lint        # ESLint check

nvm use 20 && npx prisma migrate dev --name <description>   # Schema migration
nvm use 20 && npx prisma generate                            # Regenerate client
nvm use 20 && npx prisma studio                              # Visual DB browser
```
