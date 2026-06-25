# Authentication Design

## Overview

Custom JWT cookie session — no NextAuth dependency. Two layers of protection: an Edge middleware gate and a per-request `getSession()` server-side check.

## Layer 1: Middleware (`middleware.ts`)

- Runs on the **Edge runtime** (Cloudflare Workers-compatible)
- Protects `/dashboard/:path*` and `/leads/:path*`
- Does a **cheap JWT validity check only** — no database hit
- Redirects to `/login` if the cookie is absent or the token is invalid/expired
- Imports ONLY `lib/jwt.ts` (jose — Edge-safe). Never imports bcryptjs, Prisma, or anything Node-only

**Purpose:** Fast UX protection + defense-in-depth. Not the authoritative check.

## Layer 2: `getSession()` (`lib/auth.ts`)

- Runs in the **Node runtime** inside server components and server actions
- Called in `app/dashboard/layout.tsx` to gate the protected shell
- Returns `SessionPayload | null` — null triggers a redirect to `/login`
- This is the **authoritative check**; middleware can be bypassed in unusual Next.js configurations, but layout-level `getSession()` cannot

## JWT (`lib/jwt.ts`)

| Property | Value |
|---|---|
| Algorithm | HS256 |
| Secret | `JWT_SECRET` env var (≥32 chars) |
| Expiry | 7 days |
| Library | `jose` (Edge-safe) |

```ts
// Token payload (SessionPayload)
{ sub: userId, email, name, iat, exp }
```

## Cookie (`lib/auth.ts`)

| Property | Value |
|---|---|
| Name | `session` |
| `httpOnly` | `true` — JS cannot read it |
| `secure` | `true` in production |
| `sameSite` | `lax` |
| `path` | `/` |
| `maxAge` | 7 days |

## Password handling

- **Hashing:** `bcryptjs.hash(password, 10)` — salt factor 10
- **Verification:** `bcryptjs.compare(plain, hash)`
- `bcryptjs` (pure JS) chosen over native `bcrypt` to avoid node-gyp build issues on macOS

## Security notes

- Auth errors return "Invalid credentials" regardless of whether the email exists (no user enumeration)
- The `JWT_SECRET` in `.env` is placeholder — must be replaced with a real random string in any deployment
- The shared Gemini API key must be rotated as it was exposed in plaintext during development
