// Session management and password helpers.
// Node-runtime only — never import this in middleware.ts.
import bcrypt from 'bcryptjs'
import { cookies } from 'next/headers'
import { signToken, verifyToken, type SessionPayload } from './jwt'

const COOKIE_NAME = 'session'
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7 // 7 days

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10)
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash)
}

export async function createSession(user: { id: string; email: string; name: string }): Promise<void> {
  const token = await signToken({ sub: user.id, email: user.email, name: user.name })
  const jar = await cookies()
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path:     '/',
    maxAge:   COOKIE_MAX_AGE,
  })
}

export async function getSession(): Promise<SessionPayload | null> {
  const jar   = await cookies()
  const token = jar.get(COOKIE_NAME)?.value
  if (!token) return null
  try {
    return await verifyToken(token)
  } catch {
    return null
  }
}

export async function destroySession(): Promise<void> {
  const jar = await cookies()
  jar.delete(COOKIE_NAME)
}
