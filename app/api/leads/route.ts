// POST /api/leads — delegates to createLeadCore.
// Allows curl-based testing and external integrations.
import { NextRequest, NextResponse } from 'next/server'
import { createLeadCore } from '@/lib/leads'
import { ZodError } from 'zod'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const lead = await createLeadCore(body)
    return NextResponse.json(lead, { status: 201 })
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', issues: err.issues },
        { status: 400 }
      )
    }
    console.error('[POST /api/leads]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
