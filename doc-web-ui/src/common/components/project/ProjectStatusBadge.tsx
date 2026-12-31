import { ArchiveIcon, CircleCheckIcon } from 'lucide-react'
import type { Project } from '@/common/api/projects'
import { Badge } from '../ui/badge'

const STATUSES = {
  ACTIVE: { label: 'Active', Icon: CircleCheckIcon, color: 'text-success' },
  ARCHIVED: { label: 'Archived', Icon: ArchiveIcon, color: 'text-muted-foreground' },
} as const

export function ProjectStatusBadge({ status }: Pick<Project, 'status'>) {
  const { label, Icon, color } = STATUSES[status]
  return (
    <Badge variant="outline" className={color}>
      <Icon aria-hidden="true" />
      {label}
    </Badge>
  )
}
