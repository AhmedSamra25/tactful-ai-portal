// Central definitions for domain values, badge styles, and display lists.
// Import from here — never redefine badge colors elsewhere.
import type { Category, Status } from './schemas'

// ── Badge color maps ──────────────────────────────────────────────────────────

export const CATEGORY_STYLES: Record<Category, string> = {
  Hot:  'bg-red-100 text-red-700 border border-red-200',
  Warm: 'bg-amber-100 text-amber-700 border border-amber-200',
  Cold: 'bg-slate-100 text-slate-600 border border-slate-200',
}

export const STATUS_STYLES: Record<Status, string> = {
  'New':              'bg-blue-50 text-blue-700 border border-blue-200',
  'Contacted':        'bg-yellow-50 text-yellow-700 border border-yellow-200',
  'Demo Scheduled':   'bg-purple-50 text-purple-700 border border-purple-200',
  'Not Qualified':    'bg-slate-100 text-slate-500 border border-slate-200',
  'Won':              'bg-emerald-100 text-emerald-700 border border-emerald-200',
  'Lost':             'bg-slate-200 text-slate-500 border border-slate-300',
}

// ── Domain lists ──────────────────────────────────────────────────────────────

export const STATUS_OPTIONS: Status[] = [
  'New',
  'Contacted',
  'Demo Scheduled',
  'Not Qualified',
  'Won',
  'Lost',
]

export const URGENCY_OPTIONS = ['Low', 'Medium', 'High'] as const

export const INDUSTRIES = [
  'Technology',
  'Healthcare',
  'Finance & Banking',
  'Retail & E-commerce',
  'Telecommunications',
  'Education',
  'Government',
  'Real Estate',
  'Manufacturing',
  'Media & Entertainment',
  'Other',
]

export const COMPANY_SIZES = [
  '1–10',
  '11–50',
  '51–200',
  '201–500',
  '501–1,000',
  '1,000+',
]

export const PRODUCTS = [
  'Tactful AI Chat',
  'Tactful AI Voice',
  'Tactful AI Email',
  'Tactful AI Omnichannel',
  'Tactful AI Analytics',
  'Tactful AI Full Suite',
]

export const COUNTRIES = [
  'Saudi Arabia',
  'United Arab Emirates',
  'Egypt',
  'Kuwait',
  'Qatar',
  'Bahrain',
  'Oman',
  'Jordan',
  'Lebanon',
  'Morocco',
  'Algeria',
  'Tunisia',
  'Iraq',
  'Turkey',
  'United Kingdom',
  'United States',
  'Germany',
  'France',
  'Other',
]
