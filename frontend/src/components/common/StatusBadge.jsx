import { STATUS_BADGE } from '@/utils/constants'
import { Badge } from '@/components/ui/Badge'

export const StatusBadge = ({ status }) => {
  const colorClass = STATUS_BADGE[status] || 'bg-slate-100 text-slate-700'

  const label = status?.replace(/_/g, ' ') || '-'
  const capitalizedLabel = label.toLowerCase().replace(/\b\w/g, c => c.toUpperCase())

  return (
    <Badge className={colorClass}>
      {capitalizedLabel}
    </Badge>
  )
}
