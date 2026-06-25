# Localization (EN / AR)

## Approach

Zero i18n library. A typed React state label map in `lib/i18n.ts` + a `dir` attribute on the form container.

### Toggle mechanism

```tsx
const [lang, setLang] = useState<Lang>('en')  // 'en' | 'ar'
const t = labels[lang]                        // typed label map
const dir = lang === 'ar' ? 'rtl' : 'ltr'   // CSS dir attribute
```

The `LangToggle` button (top-right) calls `setLang(l => l === 'en' ? 'ar' : 'en')`.

### RTL layout

```tsx
<div dir={dir} className="w-full max-w-2xl mx-auto">
  {/* All form content inside here flips automatically */}
</div>
```

Setting `dir="rtl"` on a container causes the browser to mirror the layout (flex direction, text alignment, element positioning). No CSS rewrites needed when using **logical Tailwind utilities**:

| Physical utility | Logical equivalent | RTL behavior |
|---|---|---|
| `pl-4` / `pr-4` | `ps-4` / `pe-4` | Swaps in RTL |
| `ml-4` / `mr-4` | `ms-4` / `me-4` | Swaps in RTL |
| `text-left` | `text-start` | Becomes text-right in RTL |
| `text-right` | `text-end` | Becomes text-left in RTL |

### Currency isolation

Dollar amounts must stay LTR even in Arabic mode (standard MENA B2B practice):

```tsx
<span dir="ltr">$75,000</span>  // Always renders left-to-right
```

### Budget slider

The native `<input type="range">` doesn't automatically flip in RTL. Keep the slider element itself in LTR, but display its label RTL:

```tsx
<div style={{ direction: 'ltr' }}>  {/* Slider stays LTR */}
  <input type="range" ... />
</div>
<span dir="ltr">$75,000</span>  {/* Value always LTR */}
```

## Label map structure (`lib/i18n.ts`)

```ts
export const labels = {
  en: {
    title:           'Request a Demo',
    companyName:     'Company Name',
    email:           'Email Address',
    // ... all labels
    budgetLabel:     (v: number) => v >= 100000 ? '$100k+' : `$${v.toLocaleString()}`,
  },
  ar: {
    title:           'طلب عرض تجريبي',
    companyName:     'اسم الشركة',
    email:           'البريد الإلكتروني',
    // ... Arabic translations
    budgetLabel:     (v: number) => v >= 100000 ? '+100,000$' : `${v.toLocaleString()}$`,
  },
} as const
```

`budgetLabel` is a function in both languages so the slider's live display can format the number correctly per locale.

## What is NOT translated

- Form validation error messages (from Zod) — stay in English (redirected via URL params)
- Dashboard UI — internal-facing, stays in English
- Success/error banners on the dashboard — English only

This scope matches the brief: localization is on the **prospect-facing lead form only**.
