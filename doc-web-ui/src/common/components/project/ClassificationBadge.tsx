import { Building2Icon, LockIcon } from 'lucide-react'
import type { Classification } from '@/common/api/projects'
import { Badge } from '../ui/badge'

// Not green or red: those say how a document is doing.
const CLASSIFICATIONS = {
  INTERNAL: { label: 'Internal', Icon: Building2Icon, color: 'text-info' },
  CONFIDENTIAL: { label: 'Confidential', Icon: LockIcon, color: 'text-warning' },
} as const

export function ClassificationBadge({ classification }: { classification: Classification }) {
  const { label, Icon, color } = CLASSIFICATIONS[classification]
  return (
    <Badge variant="outline" className={color}>
      <Icon aria-hidden="true" className="size-3 text-current" />
      {label}
    </Badge>
  )
}
