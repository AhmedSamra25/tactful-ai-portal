# Skill: prisma-db

**Trigger:** Use this skill whenever you are editing the Prisma schema, writing DB queries, creating or editing server actions that touch leads or users, or writing Zod validation in the Tactful AI portal.

---

## Prisma Client — singleton only

Always import from the singleton:
```ts
import { prisma } from '@/lib/prisma'  // always the singleton — never @prisma/client directly
```
**NEVER** write `new PrismaClient()` anywhere else. There is exactly one instance, defined in `lib/prisma.ts` using the global-cache pattern to survive dev HMR.

---

## Allowed domain values (Strings in SQLite, enforced by Zod)

**Urgency levels:**
```ts
['Low', 'Medium', 'High']
```

**Lead categories:**
```ts
['Hot', 'Warm', 'Cold']
```

**Lead statuses:**
```ts
['New', 'Contacted', 'Demo Scheduled', 'Not Qualified', 'Won', 'Lost']
```

These are defined as Zod enums in `lib/schemas.ts`. SQLite stores them as plain Strings — no Prisma-level enum. Validation happens at the Zod layer.

---

## Zod is the single source of truth for types

- Validate inputs with Zod at every server boundary (server action, route handler).
- Derive TypeScript types with `z.infer<typeof schema>` — never hand-write a duplicate interface.
- All schemas live in `lib/schemas.ts`. If you need a new shape, add it there.

```ts
// Correct
import { leadInputSchema, type LeadInput } from '@/lib/schemas'
const data: LeadInput = leadInputSchema.parse(rawInput)

// Wrong — never do this
interface LeadData { companyName: string; ... }  // duplicate of schema
```

---

## `createLeadCore` contract (the main write path)

File: `lib/leads.ts`

```
validate (Zod) → calculateLeadScore → prisma.lead.create (status: 'New') → after() { generateAIFollowUp → save aiSuggestedEmail; if Hot → sendSlackNotification }
```

- Scoring and DB write happen **synchronously** (fast path).
- AI and Slack run **inside `after()`** from `next/server` — non-blocking, post-response. Never block the form redirect on external calls.
- Both integrations return `null` / no-op when env vars are missing — they never throw into the request path.

---

## Migration discipline

Every schema change:
```bash
source ~/.nvm/nvm.sh && nvm use 20   # REQUIRED — Node 16 is too old for Prisma CLI
npx prisma migrate dev --name <describe-change>
npx prisma generate
```

**Never** skip the `nvm use 20` step — the shell doesn't persist between Bash calls. Running Prisma CLI on Node 16 will fail or produce corrupted output.

After adding/changing fields, also update:
1. `lib/schemas.ts` Zod schema
2. `lib/constants.ts` if status/category values changed
3. Any affected `docs/data-model.md`

---

## Schema quick reference

```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  password  String   // bcryptjs hash
  name      String
  createdAt DateTime @default(now())
}

model Lead {
  id                String   @id @default(cuid())
  companyName       String
  contactName       String
  email             String
  companySize       String
  industry          String
  country           String
  painPoint         String   @default("")
  interestedProduct String
  expectedBudget    Int
  urgencyLevel      String   // 'Low' | 'Medium' | 'High'
  score             Int      @default(0)
  category          String   @default("Cold")  // 'Hot' | 'Warm' | 'Cold'
  recommendedAction String   @default("")
  status            String   @default("New")   // see status list above
  aiSuggestedEmail  String?
  createdAt         DateTime @default(now())
}
```

---

## Query patterns

**Fetch all leads for dashboard (ordered newest first):**
```ts
const leads = await prisma.lead.findMany({ orderBy: { createdAt: 'desc' } })
```

**Update status:**
```ts
await prisma.lead.update({ where: { id }, data: { status } })
```

**Create lead (let `createLeadCore` handle this — don't duplicate):**
```ts
// in lib/leads.ts only
await prisma.lead.create({ data: { ...scored, status: 'New' } })
```

**User lookup:**
```ts
await prisma.user.findUnique({ where: { email } })
```
