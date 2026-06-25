import { prisma } from '@/lib/prisma'
import { StatCard } from '@/components/dashboard/StatCard'
import { LeadsTable } from '@/components/dashboard/LeadsTable'
import { Users, Flame, Zap, Snowflake } from 'lucide-react'
import type { Category } from '@/lib/schemas'

export const dynamic = 'force-dynamic'

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string }>
}) {
  const { created } = await searchParams
  const leads = await prisma.lead.findMany({ orderBy: { createdAt: 'desc' } })

  const countByCategory = (cat: Category) => leads.filter(l => l.category === cat).length

  return (
    <div className="space-y-8">
      {/* Success banner */}
      {created === '1' && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-5 py-4 flex items-center gap-3">
          <span className="text-accent text-lg">✓</span>
          <p className="text-sm text-emerald-700 font-medium">
            Lead submitted successfully! AI follow-up email is being generated in the background.
          </p>
        </div>
      )}

      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-brand">Lead Pipeline</h1>
        <p className="text-slate-500 text-sm mt-1">
          Manage and track all incoming demo requests
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Leads"
          count={leads.length}
          icon={Users}
          color="bg-slate-100 text-slate-600"
        />
        <StatCard
          label="Hot Leads"
          count={countByCategory('Hot')}
          icon={Flame}
          color="bg-red-50 text-red-500"
        />
        <StatCard
          label="Warm Leads"
          count={countByCategory('Warm')}
          icon={Zap}
          color="bg-amber-50 text-amber-500"
        />
        <StatCard
          label="Cold Leads"
          count={countByCategory('Cold')}
          icon={Snowflake}
          color="bg-blue-50 text-blue-400"
        />
      </div>

      {/* Leads table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-brand">All Leads</h2>
          <span className="text-xs text-slate-400">{leads.length} total</span>
        </div>
        <LeadsTable leads={leads} />
      </div>
    </div>
  )
}
