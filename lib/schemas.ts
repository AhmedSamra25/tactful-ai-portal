// Single source of truth for all Zod schemas.
// Derive TypeScript types with z.infer — never hand-write duplicate interfaces.
import { z } from 'zod'

// ── Domain enums ──────────────────────────────────────────────────────────────

export const UrgencyEnum = z.enum(['Low', 'Medium', 'High'])
export const CategoryEnum = z.enum(['Hot', 'Warm', 'Cold'])
export const StatusEnum = z.enum([
  'New',
  'Contacted',
  'Demo Scheduled',
  'Not Qualified',
  'Won',
  'Lost',
])

export type Urgency = z.infer<typeof UrgencyEnum>
export type Category = z.infer<typeof CategoryEnum>
export type Status = z.infer<typeof StatusEnum>

// ── Auth schemas ──────────────────────────────────────────────────────────────

export const signupSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export type SignupInput = z.infer<typeof signupSchema>
export type LoginInput = z.infer<typeof loginSchema>

// ── Lead schemas ──────────────────────────────────────────────────────────────

export const leadInputSchema = z.object({
  companyName:       z.string().min(1, 'Company name is required'),
  contactName:       z.string().min(1, 'Contact name is required'),
  email:             z.string().email('Invalid email address'),
  companySize:       z.string().min(1, 'Company size is required'),
  industry:          z.string().min(1, 'Industry is required'),
  country:           z.string().min(1, 'Country is required'),
  painPoint:         z.string().default(''),
  interestedProduct: z.string().min(1, 'Please select a product'),
  expectedBudget:    z.coerce.number().int().min(0).max(100000),
  urgencyLevel:      UrgencyEnum,
})

export type LeadInput = z.infer<typeof leadInputSchema>

export const statusUpdateSchema = z.object({
  id:     z.string().min(1),
  status: StatusEnum,
})

export type StatusUpdate = z.infer<typeof statusUpdateSchema>
