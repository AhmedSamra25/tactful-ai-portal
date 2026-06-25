// Edge-safe JWT helpers (jose only — no Node-only deps).
// This file is imported by middleware.ts — keep it free of bcrypt/Prisma/etc.
import { SignJWT, jwtVerify } from 'jose'

export interface SessionPayload {
  sub:   string  // userId
  email: string
  name:  string
  iat?:  number
  exp?:  number
}

function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error('JWT_SECRET env var is required')
  return new TextEncoder().encode(secret)
}

export async function signToken(payload: Omit<SessionPayload, 'iat' | 'exp'>): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getSecret())
}

export async function verifyToken(token: string): Promise<SessionPayload> {
  const { payload } = await jwtVerify(token, getSecret())
  return payload as unknown as SessionPayload
}
