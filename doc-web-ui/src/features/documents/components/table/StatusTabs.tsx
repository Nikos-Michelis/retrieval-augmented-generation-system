import { Badge } from '@/common/components/ui/badge'
import { TabsList, TabsTrigger } from '@/common/components/ui/tabs'
import { STATUS_FILTERS } from '../../hooks/useDocuments'

type Status = (typeof STATUS_FILTERS)[number]

const LABELS: Record<Status, string> = {
  ALL: 'All',
  PENDING: 'Pending',
  PROCESSING: 'Processing',
  READY: 'Ready',
  FAILED: 'Failed',
}

export function StatusTabs({ counts }: { counts: Record<Status, number> }) {
  // The tabs are 1px taller than the row, so without overflow-y-hidden there is a scrollbar beside them.
  return (
    <div className="max-w-full overflow-x-auto overflow-y-hidden">
      <TabsList aria-label="Documents by status">
        {STATUS_FILTERS.map((status) => (
          <TabsTrigger key={status} value={status}>
            {LABELS[status]}
            <Badge variant="secondary" className="min-w-5 bg-foreground/10 px-1.5 tabular-nums">
              {counts[status]}
            </Badge>
          </TabsTrigger>
        ))}
      </TabsList>
    </div>
  )
}
