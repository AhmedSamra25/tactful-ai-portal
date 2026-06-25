import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  label: string
  count: number
  icon:  LucideIcon
  color: string  // Tailwind color class for the icon background
}

export function StatCard({ label, count, icon: Icon, color }: StatCardProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex items-center gap-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-2xl font-bold text-brand">{count}</p>
        <p className="text-sm text-slate-500">{label}</p>
      </div>
    </div>
  )
}
