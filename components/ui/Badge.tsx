import { CATEGORY_STYLES, STATUS_STYLES } from '@/lib/constants'
import type { Category, Status } from '@/lib/schemas'

type CategoryBadgeProps = { variant: 'category'; value: Category }
type StatusBadgeProps   = { variant: 'status';   value: Status }
type BadgeProps = CategoryBadgeProps | StatusBadgeProps

export function Badge(props: BadgeProps) {
  const cls = props.variant === 'category'
    ? (CATEGORY_STYLES[props.value] ?? 'bg-slate-100 text-slate-600 border border-slate-200')
    : (STATUS_STYLES[props.value]   ?? 'bg-slate-100 text-slate-600 border border-slate-200')

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${cls}`}>
      {props.value}
    </span>
  )
}
