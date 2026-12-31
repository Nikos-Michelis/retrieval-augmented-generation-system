import { CircleCheckIcon, CircleXIcon, ClockIcon, LoaderCircleIcon } from 'lucide-react'
import { Badge } from '@/common/components/ui/badge'
import type { DocumentStatus } from '@/common/api/documents'

const STATUSES = {
  PENDING: { label: 'Pending', Icon: ClockIcon, color: 'text-muted-foreground' },
  PROCESSING: { label: 'Processing', Icon: LoaderCircleIcon, color: 'text-info' },
  READY: { label: 'Ready', Icon: CircleCheckIcon, color: 'text-success' },
  FAILED: { label: 'Failed', Icon: CircleXIcon, color: 'text-danger' },
} as const

export function StatusBadge({ status }: { status: DocumentStatus }) {
  const { label, Icon, color } = STATUSES[status]
  return (
    <Badge variant="outline" className={color}>
      <Icon aria-hidden="true" />
      {label}
    </Badge>
  )
}
