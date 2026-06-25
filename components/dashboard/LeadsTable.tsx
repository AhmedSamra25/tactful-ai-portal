import type { Lead } from '@prisma/client'
import { Badge } from '@/components/ui/Badge'
import { StatusDropdown } from './StatusDropdown'
import { AIEmailModal } from './AIEmailModal'
import type { Category, Status } from '@/lib/schemas'

interface LeadsTableProps {
  leads: Lead[]
}

export function LeadsTable({ leads }: LeadsTableProps) {
  if (leads.length === 0) {
    return (
      <div className="text-center py-20 text-slate-400">
        <p className="text-4xl mb-3">📋</p>
        <p className="font-medium text-slate-500">No leads yet</p>
        <p className="text-sm mt-1">Submit your first demo request to get started.</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-100">
            {['Company', 'Contact', 'Score', 'Category', 'Recommended Action', 'Status', 'AI Email'].map(col => (
              <th key={col} className="text-start px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {leads.map(lead => (
            <tr key={lead.id} className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
              <td className="px-4 py-3.5">
                <p className="font-medium text-brand">{lead.companyName}</p>
                <p className="text-xs text-slate-400 mt-0.5">{lead.industry}</p>
              </td>

              <td className="px-4 py-3.5">
                <p className="text-slate-700">{lead.contactName}</p>
                <p className="text-xs text-slate-400 mt-0.5">{lead.email}</p>
              </td>

              <td className="px-4 py-3.5">
                <ScorePill score={lead.score} />
              </td>

              <td className="px-4 py-3.5">
                <Badge variant="category" value={lead.category as Category} />
              </td>

              <td className="px-4 py-3.5 max-w-xs">
                <p className="text-xs text-slate-600 leading-relaxed">{lead.recommendedAction}</p>
              </td>

              <td className="px-4 py-3.5">
                <StatusDropdown leadId={lead.id} currentStatus={lead.status as Status} />
              </td>

              <td className="px-4 py-3.5">
                <AIEmailModal
                  aiSuggestedEmail={lead.aiSuggestedEmail ?? null}
                  companyName={lead.companyName}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ScorePill({ score }: { score: number }) {
  const color =
    score >= 80 ? 'bg-red-50 text-red-700 ring-1 ring-red-200' :
    score >= 50 ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200' :
                  'bg-slate-100 text-slate-600 ring-1 ring-slate-200'

  return (
    <span className={`inline-flex items-center justify-center w-10 h-7 rounded-lg text-xs font-bold tabular-nums ${color}`}>
      {score}
    </span>
  )
}
