import { CircleCheckIcon, CircleXIcon, ClockIcon, LoaderCircleIcon } from 'lucide-react'
import { Badge } from '@/common/components/ui/badge'
import type { DocumentStatus } from '@/common/api/documents'

const STATUSES = {
  PENDING: { label: 'Pending', Icon: ClockIcon, color: 'text-muted-foreground' },
  PROCESSING: { label: 'Processing', Icon: LoaderCircleIcon, color: 'text-blue-700 dark:text-blue-400' },
  READY: { label: 'Ready', Icon: CircleCheckIcon, color: 'text-green-700 dark:text-green-400' },
  FAILED: { label: 'Failed', Icon: CircleXIcon, color: 'text-red-700 dark:text-red-400' },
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
