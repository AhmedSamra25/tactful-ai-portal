'use client'

import { updateLeadStatus } from '@/app/dashboard/actions'
import { STATUS_OPTIONS } from '@/lib/constants'
import type { Status } from '@/lib/schemas'

interface StatusDropdownProps {
  leadId:        string
  currentStatus: Status
}

export function StatusDropdown({ leadId, currentStatus }: StatusDropdownProps) {
  return (
    <form>
      <select
        name="status"
        defaultValue={currentStatus}
        onChange={async e => {
          const fd = new FormData()
          fd.set('id', leadId)
          fd.set('status', e.target.value)
          await updateLeadStatus(fd)
        }}
        className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white text-slate-700 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-accent/20 cursor-pointer"
      >
        {STATUS_OPTIONS.map(s => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
    </form>
  )
}
