'use client'

import { useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { labels } from '@/lib/i18n'

interface BudgetSliderProps {
  name:  string
  lang:  Lang
  defaultValue?: number
}

export function BudgetSlider({ name, lang, defaultValue = 10000 }: BudgetSliderProps) {
  const [value, setValue] = useState(defaultValue)
  const t = labels[lang]

  return (
    <div className="space-y-3">
      {/* Live value display — always LTR for $ amounts */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-500">$0</span>
        <span dir="ltr" className="text-lg font-bold text-brand tabular-nums">
          {t.budgetLabel(value)}
        </span>
        <span className="text-sm text-slate-500">$100k+</span>
      </div>

      {/* Slider — always LTR direction (native range doesn't flip in RTL) */}
      <div style={{ direction: 'ltr' }}>
        <input
          type="range"
          name={name}
          min={0}
          max={100000}
          step={1000}
          value={value}
          onChange={e => setValue(Number(e.target.value))}
          className="w-full h-2 appearance-none rounded-full cursor-pointer"
          style={{
            background: `linear-gradient(to right, var(--accent) 0%, var(--accent) ${(value / 100000) * 100}%, #e2e8f0 ${(value / 100000) * 100}%, #e2e8f0 100%)`,
          }}
        />
      </div>

      {/* Tick labels */}
      <div className="flex justify-between text-xs text-slate-400">
        <span>$0</span>
        <span>$25k</span>
        <span>$50k</span>
        <span>$75k</span>
        <span>$100k+</span>
      </div>
    </div>
  )
}
