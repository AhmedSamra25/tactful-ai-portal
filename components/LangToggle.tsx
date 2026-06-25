'use client'

import type { Lang } from '@/lib/i18n'
import { labels } from '@/lib/i18n'
import { Globe } from 'lucide-react'

interface LangToggleProps {
  lang:     Lang
  onToggle: () => void
}

export function LangToggle({ lang, onToggle }: LangToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-colors"
    >
      <Globe className="w-4 h-4 text-accent" />
      {labels[lang].toggleLang}
    </button>
  )
}
