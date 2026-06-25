'use client'

import { useState } from 'react'
import { LangToggle } from '@/components/LangToggle'
import { BudgetSlider } from '@/components/ui/BudgetSlider'
import { UrgencySelector } from '@/components/ui/UrgencySelector'
import { labels, type Lang } from '@/lib/i18n'
import { INDUSTRIES, COMPANY_SIZES, PRODUCTS, COUNTRIES } from '@/lib/constants'
import { createLeadAction } from '@/app/leads/new/actions'

const fieldCls = 'w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm input-focus bg-white'
const selectCls = 'w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm input-focus bg-white'

export function LeadForm() {
  const [lang, setLang] = useState<Lang>('en')
  const t = labels[lang]
  const dir = lang === 'ar' ? 'rtl' : 'ltr'

  return (
    <div dir={dir} className="w-full max-w-2xl mx-auto">
      {/* Header + lang toggle */}
      <div className="flex items-start justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand">{t.title}</h1>
          <p className="text-slate-500 text-sm mt-1">{t.subtitle}</p>
        </div>
        <div className="flex-shrink-0">
          <LangToggle lang={lang} onToggle={() => setLang(l => l === 'en' ? 'ar' : 'en')} />
        </div>
      </div>

      <form action={createLeadAction} className="space-y-8">

        {/* ── Company Information ────────────────────────────────────── */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
            {t.companyInfo}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {t.companyName} *
              </label>
              <input
                name="companyName"
                type="text"
                required
                placeholder={t.phCompanyName}
                className={fieldCls}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {t.companySize} *
              </label>
              <select name="companySize" required className={selectCls}>
                <option value="">— Select —</option>
                {COMPANY_SIZES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {t.industry} *
              </label>
              <select name="industry" required className={selectCls}>
                <option value="">— Select —</option>
                {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {t.country} *
              </label>
              <select name="country" required className={selectCls}>
                <option value="">— Select —</option>
                {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
        </section>

        {/* ── Contact Information ────────────────────────────────────── */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
            {t.contactInfo}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {t.contactName} *
              </label>
              <input
                name="contactName"
                type="text"
                required
                placeholder={t.phContactName}
                className={fieldCls}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {t.email} *
              </label>
              <input
                name="email"
                type="email"
                required
                placeholder={t.phEmail}
                className={fieldCls}
              />
            </div>
          </div>
        </section>

        {/* ── Project Details ────────────────────────────────────────── */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
            {t.projectDetails}
          </h2>

          {/* Pain point */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              {t.painPoint}
            </label>
            <textarea
              name="painPoint"
              rows={4}
              placeholder={t.phPainPoint}
              className={`${fieldCls} resize-none`}
            />
            <p className="text-xs text-slate-400 mt-1">{t.painPointHint}</p>
          </div>

          {/* Product */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              {t.interestedProduct} *
            </label>
            <select name="interestedProduct" required className={selectCls}>
              <option value="">— Select a product —</option>
              {PRODUCTS.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>

          {/* Budget slider */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-3">
              {t.expectedBudget}
            </label>
            <BudgetSlider name="expectedBudget" lang={lang} defaultValue={15000} />
          </div>

          {/* Urgency */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              {t.urgencyLevel}
            </label>
            <p className="text-xs text-slate-400 mb-3">{t.urgencyHint}</p>
            <UrgencySelector name="urgencyLevel" lang={lang} defaultValue="Medium" />
          </div>
        </section>

        {/* Submit */}
        <button
          type="submit"
          className="w-full py-3.5 px-6 bg-brand text-white font-semibold rounded-xl hover:bg-slate-800 transition-colors text-sm shadow-sm"
        >
          {t.submit}
        </button>
      </form>
    </div>
  )
}
