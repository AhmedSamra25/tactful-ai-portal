// Edge-runtime route protection.
// Cheap JWT presence/validity gate — does NOT hit the DB.
// Authoritative check is getSession() inside protected layouts.
import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/jwt'

const PROTECTED_PATHS = ['/dashboard', '/leads']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const isProtected = PROTECTED_PATHS.some(p => pathname.startsWith(p))

  if (!isProtected) return NextResponse.next()

  const token = request.cookies.get('session')?.value

  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  try {
    await verifyToken(token)
    return NextResponse.next()
  } catch {
    return NextResponse.redirect(new URL('/login', request.url))
  }
}

export const config = {
  matcher: ['/dashboard/:path*', '/leads/:path*'],
}
