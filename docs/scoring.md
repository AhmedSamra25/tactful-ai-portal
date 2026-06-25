# Lead Scoring Engine

## Overview

Located at `lib/scoring.ts`. A pure function with no external dependencies — deterministic, unit-testable, no DB or network calls.

```ts
calculateLeadScore(lead) → { score, category, recommendedAction }
```

## Scoring Rubric (max 100)

### Urgency (max 30)
| Value | Points | Rationale |
|---|---|---|
| High | +30 | Immediate buying intent — highest signal |
| Medium | +15 | Active evaluation — still valuable |
| Low | +5 | Baseline score to prevent cold leads from scoring zero |

### Expected Budget (max 30)
| Range | Points | Rationale |
|---|---|---|
| > $50,000 | +30 | Enterprise budget — aligns with Tactful's ICP |
| $10,000–$50,000 | +20 | Mid-market viable |
| < $10,000 | +5 | Below typical deal size — likely exploratory |

### Company Size (max 20)
| Range | Points | Rationale |
|---|---|---|
| > 500 employees | +20 | Large CX team = clear need for AI |
| 50–500 employees | +15 | Growth-stage — often expanding support |
| < 50 employees | +5 | Too small for full-suite deployment |

### Pain Point (flat bonus)
| Condition | Points | Rationale |
|---|---|---|
| Pain point provided | +20 | Signals they've thought about their problem — easier to engage |
| No pain point | +0 | Don't penalize, but can't personalize outreach |

## Categorization

| Score | Category | Badge | Action |
|---|---|---|---|
| 80–100 | **Hot** 🔴 | Red/Orange | Book sales demo within 24 hours |
| 50–79 | **Warm** 🟡 | Yellow | Add to nurture campaign & send product education email |
| 0–49 | **Cold** 🔵 | Gray | Request more qualification details |

## Worked Example

**Input:** Urgency=High, Budget=$75,000, CompanySize=1,000+, PainPoint=provided

| Dimension | Calculation | Points |
|---|---|---|
| Urgency: High | +30 | 30 |
| Budget: $75k > $50k | +30 | 60 |
| Size: 1,000+ > 500 | +20 | 80 |
| Pain point provided | +20 | 100 |
| **Total** | | **100 — Hot** |

**Output:** `{ score: 100, category: 'Hot', recommendedAction: 'Book sales demo within 24 hours' }`

## Company Size Parsing

Company size is a free-text string from the dropdown (e.g. `"1,000+"`, `"201–500"`). The engine strips commas and extracts the upper bound number:

```
"1,000+" → strips commas → "1000+" → last number = 1000 → > 500 → +20
"51–200" → last segment = "200" → 50 ≤ 200 ≤ 500 → +15
"1–10"   → last segment = "10" → < 50 → +5
```
