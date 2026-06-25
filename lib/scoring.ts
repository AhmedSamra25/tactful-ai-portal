// Pure lead scoring engine — no external deps.
// Rubric max = 100: Urgency(30) + Budget(30) + Size(20) + PainPoint(20)
import type { LeadInput } from './schemas'
import type { Category } from './schemas'

export interface ScoreResult {
  score:             number
  category:          Category
  recommendedAction: string
}

export function calculateLeadScore(lead: Pick<LeadInput, 'urgencyLevel' | 'expectedBudget' | 'companySize' | 'painPoint'>): ScoreResult {
  let score = 0

  // Urgency (max 30)
  if (lead.urgencyLevel === 'High')   score += 30
  else if (lead.urgencyLevel === 'Medium') score += 15
  else score += 5

  // Budget (max 30)
  if (lead.expectedBudget > 50000)     score += 30
  else if (lead.expectedBudget >= 10000) score += 20
  else score += 5

  // Company size (max 20)
  // Parse the first number from strings like "1,000+", "501–1,000", "201–500", etc.
  const sizeNum = parseSizeToNumber(lead.companySize)
  if (sizeNum > 500)       score += 20
  else if (sizeNum >= 50)  score += 15
  else score += 5

  // Pain point provided (flat 20)
  if (lead.painPoint && lead.painPoint.trim().length > 0) {
    score += 20
  }

  const category          = classifyScore(score)
  const recommendedAction = getAction(category)

  return { score, category, recommendedAction }
}

function parseSizeToNumber(size: string): number {
  // Handles: "1,000+", "501–1,000", "201–500", "51–200", "11–50", "1–10"
  const cleaned = size.replace(/,/g, '').replace(/[^0-9–-]/g, '')
  // Take the last number segment to capture upper bound
  const parts = cleaned.split(/[–-]/)
  const last  = parts[parts.length - 1]
  const n     = parseInt(last ?? '0', 10)
  return isNaN(n) ? 0 : n
}

function classifyScore(score: number): Category {
  if (score >= 80) return 'Hot'
  if (score >= 50) return 'Warm'
  return 'Cold'
}

function getAction(category: Category): string {
  switch (category) {
    case 'Hot':  return 'Book sales demo within 24 hours'
    case 'Warm': return 'Add to nurture campaign & send product education email'
    case 'Cold': return 'Request more qualification details'
  }
}
