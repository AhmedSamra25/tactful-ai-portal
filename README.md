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

## Claude Code Usage

The entire portal was built end-to-end using **Claude Code** (claude-sonnet-4.6) as the sole development driver across a single extended session — not just code generation, but architecture planning, debugging, integration wiring, documentation writing, and live browser verification.

The Planning phase using the **Claude Code** (claude-Opus-4.8)

---

### 1. How Claude Code Was Used

Claude Code was used as a **senior engineer pair** that owned the full development lifecycle:



1. **Planning first** — before writing a single line of code, Claude was asked to produce a complete implementation plan (`PLAN.md`) covering architecture, module order, risks, and verification steps. This plan was committed to the repo as a deliverable.
2. **Skills before code** — two reusable context files were created under `.claude/skills/` (`tactful-ui` and `prisma-db`) to keep brand tokens, DB conventions, and component rules consistent across all modules without re-explaining them every turn.
3. **Module-by-module build** — Claude built each layer in dependency order: foundation → data layer → auth → scoring → lead form → dashboard → integrations → docs.
4. **Live verification** — after the build, Claude used the browser preview tool to walk through every user flow: signup, login, lead form (including Arabic RTL mode), dashboard, AI email modal, and Slack notification trigger.
5. **Debugging in-session** — when package version conflicts surfaced (Prisma v7, Tailwind v4), Claude diagnosed and resolved them without stopping to ask.

Total: **409 API turns**, ~$19 USD in compute, with ~38M tokens served from prompt cache (token optimization via lean CLAUDE.md + skills).
Token Consumption
Metric	Count
API turns (tool calls + responses)	409
Input tokens	27,505
Output tokens	211,063
Cache read tokens	38,848,332
Cache write tokens	1,108,337
Estimated cost	~$19 USD

---
### 2. Token-optimization & clean-code strategy
- Lean CLAUDE.md + 2 skills carry always-true facts so each module doesn't re-derive brand/db/env context.
- Modular build with /clear at phase boundaries (phases share almost no working state beyond CLAUDE.md); /compact mid-phase if long. Independent modules (scoring, components) can be built by parallel agents.
- Stabilize lib/scoring.ts + lib/schemas.ts early so later phases reference signatures, not bodies.
- Clean code: strict+noUncheckedIndexedAccess, server components by default, Zod z.infer types (no hand-written dupes), colors in one place, integrations never throw into the request path, generic auth errors.

---
### 3. What Prompts Were Used

| Phase | Prompt (paraphrased) |
|---|---|
| Foundation | "Read the 7-session spec. Create PLAN.md, CLAUDE.md, and two reusable skills in `.claude/skills/` before writing any app code." |
| Scaffold | "Scaffold Next.js 15 with TypeScript, Tailwind, App Router. Pin brand tokens as CSS vars + Tailwind aliases. No raw hex anywhere." |
| Data layer | "Create Prisma schema for User and Lead. Generate migration. Write all Zod schemas in `lib/schemas.ts` — single source of truth, no duplicate interfaces." |
| Auth | "Custom JWT cookie auth only — no NextAuth. Use jose (Edge-safe) for tokens, bcryptjs for passwords. Two-layer protection: Edge middleware + `getSession()` in the dashboard layout." |
| Scoring engine | "Pure function `calculateLeadScore()` in `lib/scoring.ts`. Urgency H/M/L, Budget tiers, Company size tiers, pain point flat bonus. No external deps, fully deterministic." |
| Lead form | "LeadForm client component. EN/AR language toggle — RTL layout, Tailwind logical utilities, LTR-isolated currency. Budget slider component. Urgency selector as colored buttons, not a dropdown." |
| Integrations | "Gemini REST API for AI follow-up email per lead. Slack Incoming Webhook when category is Hot. Both run inside Next.js `after()` — non-blocking. Both degrade gracefully when env vars are missing." |
| Dashboard | "Dashboard shows 4 stat cards, leads table with Badge, StatusDropdown (inline server action), AIEmailModal. Server component by default." |
| Docs | "Write `docs/architecture.md`, `docs/auth.md`, `docs/scoring.md`, `docs/integrations.md`, `docs/localization.md`, `docs/data-model.md`. Full README with Mini PRD, V2 roadmap, and Claude Code usage notes." |
| Debug | "Prisma throws `Module not found: @/app/generated/prisma` — diagnose." / "Server action type error: `Promise<{ error: string }>` not assignable." |
| Verification | "Run the dev server. Walk through: login, signup, lead form in Arabic, submit a hot lead, check dashboard, open AI email modal, confirm Slack fired." |

---

### 4. What Claude Generated

**Application code (100% AI-generated):**
- `middleware.ts` — Edge JWT gate protecting `/dashboard` and `/leads`
- `lib/jwt.ts`, `lib/auth.ts` — JWT signing/verification + session helpers
- `lib/schemas.ts` — all Zod schemas (leadInput, signup, login, statusUpdate + inferred types)
- `lib/scoring.ts` — deterministic scoring algorithm (0–100) with category + action output
- `lib/leads.ts` — `createLeadCore` shared create path with `after()` side effects
- `lib/gemini.ts`, `lib/integrations.ts` — Gemini AI fetch wrapper + Slack webhook, both with graceful degradation
- `lib/i18n.ts` — full EN/AR label map with Arabic translations and locale-aware budget formatter
- `lib/constants.ts` — badge color maps, status/industry/product/country enums
- `app/(auth)/login/`, `app/(auth)/signup/` — auth pages + server actions
- `app/dashboard/` — layout (auth gate), page (lead stats + table), actions (status update)
- `app/leads/new/` — lead form page + server action
- `app/api/leads/route.ts` — REST POST endpoint (same scoring logic, curl-testable)
- All UI components: `BudgetSlider`, `UrgencySelector`, `Badge`, `LangToggle`, `StatCard`, `LeadsTable`, `StatusDropdown`, `AIEmailModal`
- `tailwind.config.ts`, `postcss.config.js`, `app/globals.css` — brand token system

**Documentation:**
- `PLAN.md` — full project plan committed to repo
- `CLAUDE.md` — persistent context file for token-efficient future sessions
- `.claude/skills/tactful-ui/SKILL.md` — brand tokens, component rules, RTL conventions
- `.claude/skills/prisma-db/SKILL.md` — DB conventions, Zod rules, migration discipline
- `docs/architecture.md`, `docs/auth.md`, `docs/scoring.md`, `docs/integrations.md`, `docs/localization.md`, `docs/data-model.md`
- This `README.md`

---

### 5. What Was Changed Manually

These were human-provided inputs — Claude could not have produced them:

| What | Details |
|---|---|
| **Product spec** | The full 7-session requirements document defining every feature, field, and integration |
| **AI provider choice** | Google Gemini was specified instead of OpenAI or Anthropic |
| **Gemini API key** | Added to `.env` manually (`GEMINI_API_KEY`) |
| **Slack webhook URL** | Added to `.env` manually (`SLACK_WEBHOOK_URL`) |
| **Port override** | Directed Claude to use port 3333 because port 3000 was occupied by another local project (Speaking Genie) |
| **"Skills before code" directive** | Explicit instruction to create `.claude/skills/` before any app code — shaped the entire architecture approach |
| **"Document everything" directive** | Explicit requirement for `docs/` folder and `PLAN.md` as committed deliverables |
| **GitHub PAT** | Personal access token provided to create and push the repository |

No application code was written or edited by hand.

---

### 6. Where Claude Was Useful

**Architecture and design decisions — all proposed by Claude unprompted:**
- Two-layer auth: cheap Edge middleware for redirect UX + authoritative `getSession()` in the dashboard layout for security. Most tutorials use just one; Claude proposed both.
- `after()` for fire-and-forget integrations: form submits instantly, AI and Slack run post-response. This is the correct pattern for non-blocking side effects in Next.js 15.
- Zod as the single source of truth for types: all schemas in `lib/schemas.ts`, `z.infer` everywhere — no duplicate hand-written interfaces.
- `createLeadCore` as a shared function: both the server action and the REST API route delegate to the same function, so scoring and side effects can never diverge.

**Handling complexity without guidance:**
- RTL edge cases in the Arabic form: slider direction, currency LTR isolation, Tailwind logical utilities (`ps-/pe-/text-start`) — Claude handled all of these without being told how.
- Graceful degradation: both Gemini and Slack integrations catch every error and `console.warn` without throwing into the request — Claude added this proactively.
- Company size string parsing: the scoring engine correctly handles strings like `"1,000+"` and `"51–200"` by stripping commas and extracting the upper-bound number.

**Speed:** The entire portal — 64 files, 9,717 lines of code, full docs — was produced in a single session without any code written by hand.

---

### 7. Where Claude Was Wrong or Needed Correction

| Problem | What Went Wrong | How It Was Resolved |
|---|---|---|
| **npm scaffold rejected the directory name** | `TactfulAI` has uppercase letters — npm rejects it as a package name and the scaffold command failed silently | Claude diagnosed the cause, scaffolded to a temp path `/tmp/tactful-portal`, then moved the files to the project root |
| **Tailwind v4 installed by default** | `create-next-app@15` installs Tailwind v4, which uses a completely different config format (no `tailwind.config.ts`, no `@tailwind` directives) — the entire styling system was wrong | Claude caught the version mismatch, uninstalled v4, installed v3.4.17, removed `postcss.config.mjs`, and rewrote `postcss.config.js` in v3 format |
| **Prisma v7 breaking change** | `npm install prisma` resolved v7, which generates the client to `app/generated/prisma/` with no `index.ts` — every `import { PrismaClient }` broke with `Module not found` | Claude diagnosed the import error, identified it as a Prisma v7 architectural change, downgraded to v5, removed `prisma.config.ts` and `app/generated/`, and fixed all imports |
| **Prisma v7 constructor incompatibility** | Even after fixing imports, Prisma v7's `PrismaClient` constructor requires a mandatory driver adapter argument — plain SQLite is not supported | Resolved as part of the v5 downgrade — no separate fix needed |
| **Server action return type error** | Auth actions were typed as `Promise<{ error: string }>` which is not assignable to Next 15's form action type signature | Changed both actions to `Promise<void>` and moved error communication to URL query params (`redirect('/login?error=...')`) |
| **Broken `node_modules/.bin/next` symlink** | Copying `node_modules/` with `cp -r` converted the symlink to a regular file — `npm run dev` failed with a "not executable" error | Claude identified the broken symlink, deleted it, and re-created it with `ln -s` |
| **Shell does not persist Node version** | Each Bash tool call starts a fresh shell — `nvm use 20` from one call doesn't carry to the next, so npm/prisma commands silently used Node 16 | Encoded `source ~/.nvm/nvm.sh && nvm use 20` as a non-negotiable prefix rule in `CLAUDE.md` and applied it to every command going forward |
| **Preview server used system Node 16** | The browser preview launch config picked up the system Node (v16) even when the npm path was specified, breaking the dev server startup | Fixed by switching the config to use the absolute path to the Node 20 binary (`/Users/m2/.nvm/versions/node/v20.20.2/bin/node`) alongside the absolute path to the `next` binary |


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
