'use client'

import { useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { labels } from '@/lib/i18n'

const OPTIONS = ['Low', 'Medium', 'High'] as const
type UrgencyLevel = typeof OPTIONS[number]

const OPTION_STYLES: Record<UrgencyLevel, { active: string; icon: string }> = {
  Low:    { active: 'bg-slate-100 border-slate-400 text-slate-700', icon: '🟢' },
  Medium: { active: 'bg-amber-50 border-amber-400 text-amber-700',  icon: '🟡' },
  High:   { active: 'bg-red-50 border-red-400 text-red-700',        icon: '🔴' },
}

interface UrgencySelectorProps {
  name: string
  lang: Lang
  defaultValue?: UrgencyLevel
}

export function UrgencySelector({ name, lang, defaultValue = 'Medium' }: UrgencySelectorProps) {
  const [selected, setSelected] = useState<UrgencyLevel>(defaultValue)
  const t = labels[lang]

  const labelMap: Record<UrgencyLevel, string> = {
    Low:    t.low,
    Medium: t.medium,
    High:   t.high,
  }

  return (
    <div className="flex gap-3 flex-wrap">
      <input type="hidden" name={name} value={selected} />
      {OPTIONS.map(opt => {
        const isActive = selected === opt
        const styles   = OPTION_STYLES[opt]
        return (
          <button
            key={opt}
            type="button"
            onClick={() => setSelected(opt)}
            className={`
              flex-1 min-w-[90px] py-3 px-4 rounded-xl border-2 text-sm font-semibold
              transition-all duration-150 flex items-center justify-center gap-2
              ${isActive
                ? `${styles.active} shadow-sm scale-105`
                : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
              }
            `}
          >
            <span>{styles.icon}</span>
            {labelMap[opt]}
          </button>
        )
      })}
    </div>
  )
}
