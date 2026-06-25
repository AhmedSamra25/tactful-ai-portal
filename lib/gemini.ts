// Low-level Gemini REST wrapper.
// Returns null on any failure — callers should handle null gracefully.
const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models'

export async function callGemini(prompt: string): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY
  const model  = process.env.GEMINI_MODEL ?? 'gemini-3.1-flash-lite'

  if (!apiKey) {
    console.warn('[gemini] skipped: GEMINI_API_KEY not set')
    return null
  }

  try {
    const res = await fetch(`${GEMINI_BASE}/${model}:generateContent?key=${apiKey}`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    })

    if (!res.ok) {
      console.warn(`[gemini] API error ${res.status}: ${await res.text()}`)
      return null
    }

    const data = await res.json() as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text
    return text ?? null
  } catch (err) {
    console.warn('[gemini] fetch failed:', err)
    return null
  }
}
