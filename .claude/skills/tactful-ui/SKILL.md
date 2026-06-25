# Skill: tactful-ui

**Trigger:** Use this skill whenever you are building or editing any React component, page, form, badge, table, or applying Tailwind / brand styling in the Tactful AI portal.

---

## Brand Tokens — the ONE source of truth

| Token | Value | Tailwind class | CSS var |
|---|---|---|---|
| Deep Tech Blue | `#0f172a` | `bg-brand` / `text-brand` | `var(--brand)` |
| Emerald Accent | `#10b981` | `bg-accent` / `text-accent` | `var(--accent)` |
| Amber Warning | `#f59e0b` | `bg-warn` / `text-warn` | `var(--warn)` |
| Light Background | `#f8fafc` | `bg-bg` | `var(--bg)` |

**Rule: NEVER write raw hex values in JSX, TSX, or Tailwind class strings.** Always use the Tailwind aliases above or `var(--token)` in CSS. Colors are defined in exactly two places: `app/globals.css` (CSS vars) and `tailwind.config.ts` (`theme.extend.colors`). Adding a color anywhere else is a bug.

---

## Badge Color Maps (defined once in `lib/constants.ts`)

```ts
// Category badges
CATEGORY_STYLES = {
  Hot:  'bg-red-100 text-red-700 border-red-200',
  Warm: 'bg-amber-100 text-amber-700 border-amber-200',
  Cold: 'bg-slate-100 text-slate-600 border-slate-200',
}
// Status badges
STATUS_STYLES = {
  New:              'bg-blue-50 text-blue-700 border-blue-200',
  Contacted:        'bg-yellow-50 text-yellow-700 border-yellow-200',
  'Demo Scheduled': 'bg-purple-50 text-purple-700 border-purple-200',
  'Not Qualified':  'bg-slate-100 text-slate-500 border-slate-200',
  Won:              'bg-emerald-100 text-emerald-700 border-emerald-200',
  Lost:             'bg-slate-200 text-slate-500 border-slate-300',
}
```

**Rule:** import these maps in `Badge` component — never re-define badge colors inline.

---

## Component Inventory — reuse before creating

| Component | Path | When to use |
|---|---|---|
| `Button` | `components/ui/Button.tsx` | Any clickable button; variants: `primary | secondary | ghost | danger` |
| `Field` | `components/ui/Field.tsx` | Label + input wrapper (handles error message too) |
| `Input` | `components/ui/Input.tsx` | Text/email/number inputs |
| `Select` | `components/ui/Select.tsx` | Native select dropdowns |
| `Badge` | `components/ui/Badge.tsx` | Category and status chips; pass `variant="category"` or `variant="status"` + value |
| `BudgetSlider` | `components/ui/BudgetSlider.tsx` | $0–$100k+ range slider — the growth UX slider |
| `UrgencySelector` | `components/ui/UrgencySelector.tsx` | Low/Med/High button group |
| `StatCard` | `components/dashboard/StatCard.tsx` | Metric tile (icon + label + count) |
| `LeadsTable` | `components/dashboard/LeadsTable.tsx` | Full leads table with badges + status dropdown |
| `StatusDropdown` | `components/dashboard/StatusDropdown.tsx` | Inline status changer (client, calls server action) |
| `AIEmailModal` | `components/dashboard/AIEmailModal.tsx` | Expandable/modal showing aiSuggestedEmail |
| `LeadForm` | `components/leads/LeadForm.tsx` | Full lead submission form with localization |
| `LangToggle` | `components/LangToggle.tsx` | EN/AR toggle button |

**Rule:** check this list before writing a new component. If one exists, extend it rather than duplicating.

---

## Server vs Client component rule

Default to **server components** (no directive = server). Only add `'use client'` to:
- `LeadForm`, `BudgetSlider`, `UrgencySelector`, `LangToggle` (form + interactivity)
- `StatusDropdown`, `AIEmailModal` (onChange handlers, modal state)
- Any component using `useState`, `useEffect`, `useRef`, event handlers

Everything else (pages, layouts, table rows, stat cards, badges) stays as server components.

---

## Lucide-React convention

```tsx
import { Building2, User, Mail, TrendingUp, Flame, Zap, Snowflake } from 'lucide-react'
// Usage: <Building2 className="w-4 h-4 text-brand" />
// Size: w-4 h-4 (small/inline), w-5 h-5 (medium), w-6 h-6 (large/heading)
```

---

## RTL + localization rules

- When `lang === 'ar'`, set `dir="rtl"` on the **form container div** (not the whole page).
- Use **logical Tailwind utilities** everywhere: `ps-` / `pe-` (not `pl-`/`pr-`), `ms-` / `me-`, `text-start` / `text-end` — these flip automatically with `dir`.
- **Currency amounts ($ values) MUST be isolated**: wrap in `<span dir="ltr">$50,000</span>` — Arabic text is RTL but dollar signs stay LTR.
- The `LangToggle` button stays top-right via `flex justify-between` — it flips naturally with the container `dir`.
- Slider track direction: the native `<input type="range">` doesn't automatically flip in RTL. In Arabic mode, add `style={{ direction: 'ltr' }}` to the slider element (but display the label RTL).

---

## Typography & spacing conventions

- Page headings: `text-2xl font-bold text-brand`
- Section labels: `text-sm font-medium text-slate-600`
- Card containers: `bg-white rounded-xl border border-slate-200 shadow-sm p-6`
- Table header cells: `text-xs font-semibold text-slate-500 uppercase tracking-wide`
- Input focus ring: `focus:ring-2 focus:ring-accent/20 focus:border-accent`
