# Mini Lead Qualification Portal — Project Plan

**Product:** Tactful AI Lead Qualification Portal  
**Stack:** Next.js 15 (App Router) · TypeScript (strict) · Tailwind CSS v3.4 · Prisma 6 + SQLite · custom JWT cookie auth · Gemini AI (REST) · Slack webhook  
**Purpose:** Job-application demo for Tactful AI — an enterprise Agentic CX platform. Prospects submit demo requests, the system scores them, drafts AI follow-up emails, notifies Slack on hot leads, and exposes a pipeline dashboard for the internal team.

---

## Goals

1. **Reduce Time-to-Touch for hot leads.** The scoring rubric prioritizes high-budget, high-urgency prospects so the sales team can act on the hottest leads within 24 hours.
2. **MENA-ready UX.** Full Arabic localization toggle (RTL, translated labels) to demonstrate readiness for the MENA market Tactful serves.
3. **Growth UX.** Visual budget slider + urgency selector (not boring dropdowns) to demonstrate product-sense.
4. **Double integration.** Both Slack (operational alert) and AI (email drafting) in one app to prove competence with Tactful's Agentic CX use cases.
5. **Clean, token-optimized build.** CLAUDE.md + two skills as lean persistent context so every build phase is self-contained without re-pasting brand/DB/conventions.

---

## Architecture

### Request flows

**Lead creation:**
```
/leads/new (form submit)
  → createLead server action
    → Zod validate (lib/schemas.ts)
    → calculateLeadScore (lib/scoring.ts)
    → prisma.lead.create (status: 'New')
    → revalidatePath('/dashboard') + redirect  ← fast path ends
    → after() {
        generateAIFollowUp (lib/gemini.ts)
        prisma.lead.update (aiSuggestedEmail)
        if Hot → sendSlackNotification (lib/integrations.ts)
      }
```

**Dashboard status update:**
```
StatusDropdown (onChange)
  → updateLeadStatus server action
    → Zod validate
    → prisma.lead.update
    → revalidatePath('/dashboard')
```

**Authentication:**
```
signup/login action
  → bcryptjs hash / compare
  → jose signToken
  → cookies().set('session', ...)
  → redirect to /dashboard

middleware.ts (Edge)
  → verifyToken (jose only — no Prisma/bcrypt)
  → redirect to /login if invalid

getSession() in layout/action
  → cookies().get('session') → verifyToken → SessionPayload | null
  → authoritative gate for protected routes
```

### File tree
```
/
├── PLAN.md                     ← this file
├── CLAUDE.md                   ← persistent build context
├── README.md                   ← setup + PRD (generated in M8)
├── .nvmrc                      ← "20"
├── .env.example                ← placeholder secrets
├── .gitignore
├── middleware.ts               ← JWT presence gate
├── next.config.ts
├── tailwind.config.ts          ← brand tokens via theme.extend.colors
├── postcss.config.js
├── tsconfig.json               ← strict + noUncheckedIndexedAccess
├── prisma/
│   ├── schema.prisma
│   └── dev.db                  ← gitignored
├── app/
│   ├── globals.css             ← CSS vars + base
│   ├── layout.tsx              ← root shell
│   ├── page.tsx                ← redirect
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   ├── login/actions.ts
│   │   ├── signup/page.tsx
│   │   └── signup/actions.ts
│   ├── dashboard/
│   │   ├── layout.tsx          ← protected shell + nav
│   │   ├── page.tsx            ← stats + table
│   │   └── actions.ts          ← updateLeadStatus
│   ├── leads/new/
│   │   ├── page.tsx
│   │   └── actions.ts          ← createLead
│   └── api/leads/
│       └── route.ts            ← POST delegate to createLeadCore
├── lib/
│   ├── prisma.ts               ← singleton
│   ├── jwt.ts                  ← signToken / verifyToken (Edge-safe)
│   ├── auth.ts                 ← session + password helpers
│   ├── schemas.ts              ← all Zod schemas
│   ├── scoring.ts              ← calculateLeadScore (pure)
│   ├── leads.ts                ← createLeadCore
│   ├── integrations.ts         ← sendSlackNotification + generateAIFollowUp
│   ├── gemini.ts               ← callGemini REST wrapper
│   ├── i18n.ts                 ← EN/AR label map
│   └── constants.ts            ← badge maps, enums
├── components/
│   ├── ui/
│   │   ├── Button.tsx
│   │   ├── Field.tsx
│   │   ├── Input.tsx
│   │   ├── Select.tsx
│   │   ├── Badge.tsx
│   │   ├── BudgetSlider.tsx
│   │   └── UrgencySelector.tsx
│   ├── dashboard/
│   │   ├── StatCard.tsx
│   │   ├── LeadsTable.tsx
│   │   ├── StatusDropdown.tsx
│   │   └── AIEmailModal.tsx
│   ├── leads/
│   │   └── LeadForm.tsx
│   └── LangToggle.tsx
└── docs/
    ├── architecture.md
    ├── data-model.md
    ├── auth.md
    ├── scoring.md
    ├── integrations.md
    └── localization.md
```

---

## Scoring Rubric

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
| **Max** | **100** |

**Categories:** Hot = 80–100 · Warm = 50–79 · Cold = 0–49

**Recommended actions:**
- Hot → "Book sales demo within 24 hours"
- Warm → "Add to nurture campaign & send product education email"
- Cold → "Request more qualification details"

---

## Module build order

| Module | Key deliverables |
|---|---|
| **Phase 0** | `.claude/skills/tactful-ui`, `.claude/skills/prisma-db`, `CLAUDE.md`, `PLAN.md` (this file) |
| **M1** | Next.js scaffold, Tailwind v3.4 tokens, global layout, `.env.example` |
| **M2** | Prisma schema, migration, `lib/prisma.ts`, `lib/schemas.ts`, `lib/constants.ts` |
| **M3** | `lib/jwt.ts`, `lib/auth.ts`, `middleware.ts`, signup/login pages + actions |
| **M4** | `lib/scoring.ts` |
| **M5** | `LeadForm`, `BudgetSlider`, `UrgencySelector`, `lib/i18n.ts`, `lib/leads.ts`, form actions + API route |
| **M6** | `/dashboard` page, `StatCard`, `LeadsTable`, `Badge`, `StatusDropdown`, `AIEmailModal`, `updateLeadStatus` action |
| **M7** | `lib/gemini.ts`, `lib/integrations.ts`, wire `after()` into `createLeadCore` |
| **M8** | `README.md`, `docs/*.md` final sweep, end-to-end verification |

---

## Key design decisions

| Decision | Choice | Rationale |
|---|---|---|
| Auth | Custom JWT cookie (jose + bcryptjs) | Fewer deps, no NextAuth config sprawl, fully understandable |
| AI provider | Google Gemini REST | Client's key verified; `gemini-3.1-flash-lite` is fast + cheap |
| AI/Slack timing | `after()` — fire-and-forget | Instant form redirect; honest Time-to-Touch UX |
| Password hashing | `bcryptjs` | Pure JS, avoids node-gyp native build fragility on macOS |
| Tailwind version | 3.4 (not v4) | v3 `tailwind.config.ts` matches the brand-token approach in the brief |
| Status updates | Server action (not route handler) | Co-located, CSRF-safe, auto-revalidate, no client fetch boilerplate |
| Localization | React state map + `dir` attr | Simple, no i18n library overhead |
| DB | SQLite (local) | Demo scope; V2 would move to Postgres for serverless |

---

## Env vars required

```bash
DATABASE_URL="file:./prisma/dev.db"
JWT_SECRET="<32+ char random string>"

# Optional — app degrades gracefully without these
GEMINI_API_KEY="<your key>"
GEMINI_MODEL="gemini-3.1-flash-lite"
SLACK_WEBHOOK_URL="<your webhook>"
```

---

## V2 Roadmap

- WhatsApp outreach automation (via Twilio / Tactful's own channels)
- Postgres database (for Vercel/serverless deployment)
- Email automation integration (SendGrid / Resend)
- Lead assignment to sales reps
- CSV export of leads
- Real-time dashboard updates via Server-Sent Events

---

## Risks & mitigations

| Risk | Mitigation |
|---|---|
| Node 16 active | `nvm use 20` before every command; enforced in CLAUDE.md |
| Tailwind v4 installed by scaffold | Immediate downgrade to 3.4 step in M1 |
| Middleware importing Node libs | `lib/jwt.ts` has zero Node-only deps; only thing middleware imports |
| Gemini preview model instability | Model id in `GEMINI_MODEL` env; graceful null-return on any failure |
| SQLite on serverless | Documented as local-only demo |
| Shared Gemini key | Key in `.env` only (gitignored); recommend rotating after demo |

---

## Verification checklist

- [ ] `/` redirects to `/login` (unauthenticated)
- [ ] Signup creates user → auto-login → `/dashboard` (httpOnly cookie set)
- [ ] Logout → session cleared → `/login`
- [ ] `/leads/new`: EN→AR toggle flips layout RTL + translates labels
- [ ] Budget slider renders, shows live $ value
- [ ] Urgency selector shows three buttons, one selectable
- [ ] Submit hot lead (Budget >$50k, Urgency High, pain point provided) → redirect to dashboard
- [ ] Lead appears with correct Score, Category "Hot", badge color
- [ ] Status dropdown changes status → persists on refresh
- [ ] AIEmailModal shows generated email within seconds of submission
- [ ] Slack message received for Hot lead
- [ ] Without GEMINI_API_KEY: lead still creates, console shows `[gemini] skipped`
- [ ] Without SLACK_WEBHOOK_URL: Hot lead still creates, console shows `[slack] skipped`
- [ ] `curl -X POST localhost:3000/api/leads -H 'content-type: application/json' -d '{...}'` → 201 (valid) / 400 (invalid)
- [ ] `npm run build` passes with no type errors
