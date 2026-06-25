# Data Model

## Prisma Schema

Located at `prisma/schema.prisma`. SQLite database at `prisma/dev.db`.

### User
| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK |
| `email` | String | Unique |
| `password` | String | bcryptjs hash (never stored plain) |
| `name` | String | Display name |
| `createdAt` | DateTime | Auto |

### Lead
| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK |
| `companyName` | String | |
| `contactName` | String | |
| `email` | String | Prospect's email |
| `companySize` | String | e.g. "1,000+", "201–500" |
| `industry` | String | e.g. "Technology", "Healthcare" |
| `country` | String | |
| `painPoint` | String | Default "" — optional field |
| `interestedProduct` | String | Tactful product of interest |
| `expectedBudget` | Int | USD, 0–100000 |
| `urgencyLevel` | String | "Low" \| "Medium" \| "High" |
| `score` | Int | 0–100 (computed by scoring engine) |
| `category` | String | "Hot" \| "Warm" \| "Cold" |
| `recommendedAction` | String | Human-readable next action |
| `status` | String | See lifecycle below |
| `aiSuggestedEmail` | String? | Nullable, set after Gemini call |
| `createdAt` | DateTime | Auto |

## Status Lifecycle

```
New → Contacted → Demo Scheduled → Won
                                 → Lost
  → Not Qualified (at any point)
```

| Status | Meaning | Badge color |
|---|---|---|
| New | Just submitted | Blue |
| Contacted | Sales reached out | Yellow |
| Demo Scheduled | Demo booked | Purple |
| Not Qualified | Disqualified | Gray |
| Won | Customer | Emerald green |
| Lost | No deal | Dark gray |

## Zod Schemas (`lib/schemas.ts`)

All TypeScript types are derived from these schemas with `z.infer<>`. Never hand-write duplicate interfaces.

```ts
leadInputSchema   // Form submission validation
signupSchema      // Signup action validation
loginSchema       // Login action validation
statusUpdateSchema // Status change validation

// Enum types exported for use in components:
UrgencyEnum  // 'Low' | 'Medium' | 'High'
CategoryEnum // 'Hot' | 'Warm' | 'Cold'
StatusEnum   // 'New' | 'Contacted' | 'Demo Scheduled' | 'Not Qualified' | 'Won' | 'Lost'
```

## Migration

```bash
# Initial schema
nvm use 20 && npx prisma migrate dev --name init

# After schema changes
nvm use 20 && npx prisma migrate dev --name <describe-change>
nvm use 20 && npx prisma generate
```
