# Architecture Overview

## Request Flows

### Lead creation
```
User: POST /leads/new (form submit)
  → createLeadAction (server action, app/leads/new/actions.ts)
    → createLeadCore (lib/leads.ts)
      → Zod validate (lib/schemas.ts)
      → calculateLeadScore (lib/scoring.ts) 
      → prisma.lead.create (status: 'New')  ← synchronous fast path
      → revalidatePath('/dashboard') + redirect('/dashboard?created=1')
      → after() {                           ← post-response, non-blocking
          generateAIFollowUp (lib/integrations.ts → lib/gemini.ts)
          prisma.lead.update (aiSuggestedEmail)
          if Hot → sendSlackNotification (lib/integrations.ts)
        }

Also available: POST /api/leads (app/api/leads/route.ts)
  → Same createLeadCore; returns JSON 201/400
  → Curl-testable: curl -X POST localhost:3000/api/leads -H 'content-type: application/json' -d '{...}'
```

### Status update
```
StatusDropdown onChange (client component)
  → updateLeadStatus (server action, app/dashboard/actions.ts)
    → Zod validate
    → prisma.lead.update
    → revalidatePath('/dashboard')
```

### Authentication
```
Signup/Login form submit
  → server action (app/(auth)/*/actions.ts)
    → Zod validate
    → bcryptjs hash (signup) / compare (login)
    → signToken (lib/jwt.ts) → cookies().set('session', ...)
    → redirect('/dashboard')

middleware.ts (Edge runtime)
  → verifyToken (lib/jwt.ts — Edge-safe)
  → redirect to /login if token missing/invalid
  → Protects: /dashboard/:path*, /leads/:path*

getSession() (lib/auth.ts)
  → cookies().get('session') → verifyToken → SessionPayload | null
  → Called in app/dashboard/layout.tsx for authoritative check
  → Called in app/page.tsx for the root redirect
```

## Key architecture decisions

| Decision | Rationale |
|---|---|
| `after()` for AI + Slack | Keeps form submit < 200ms; honest "Time-to-Touch" UX |
| Middleware = presence gate only | Edge runtime can't use Prisma/bcrypt; authoritative check is `getSession()` |
| Server action for status update | Co-located, CSRF-safe, auto-revalidate, no client fetch boilerplate |
| API route delegates to `createLeadCore` | One create path, two entry points (form + API) |
| Zod in `lib/schemas.ts` | Single source of truth; `z.infer` types, no duplicate interfaces |

## Layer map
```
Browser (React)
  └── Client components: LeadForm, BudgetSlider, UrgencySelector, LangToggle, StatusDropdown, AIEmailModal

Next.js Server (Node runtime)
  ├── Server components: pages, layouts, LeadsTable, StatCard, Badge
  ├── Server actions: createLeadAction, updateLeadStatus, signupAction, loginAction, logoutAction
  └── Route handlers: POST /api/leads

Next.js Edge (Cloudflare Workers runtime)
  └── middleware.ts — imports ONLY lib/jwt.ts (no Node-only deps)

Lib layer
  ├── lib/prisma.ts    → SQLite via Prisma
  ├── lib/auth.ts      → bcryptjs + cookies (Node-only)
  ├── lib/jwt.ts       → jose SignJWT / jwtVerify (Edge-safe)
  ├── lib/scoring.ts   → pure function, no deps
  ├── lib/leads.ts     → composes prisma + scoring + integrations
  ├── lib/gemini.ts    → fetch wrapper (graceful null on failure)
  └── lib/integrations.ts → Gemini + Slack (graceful null/skip on missing env)
```
