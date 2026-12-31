import { Badge } from '@/common/components/ui/badge'
import { TabsList, TabsTrigger } from '@/common/components/ui/tabs'
import { STATUS_FILTERS } from '../../hooks/useDocuments'
import { STATUS_LABELS, type StatusFilter } from '../../utils/statusLabels'

export function StatusTabs({ counts }: { counts: Record<StatusFilter, number> }) {
  // The tabs are 1px taller than the row, so without overflow-y-hidden there is a scrollbar beside them.
  return (
    <div className="hidden max-w-full overflow-x-auto overflow-y-hidden @min-[58rem]/main:block">
      <TabsList aria-label="Documents by status">
        {STATUS_FILTERS.map((status) => (
          <TabsTrigger key={status} value={status}>
            {STATUS_LABELS[status]}
            <Badge variant="secondary" className="min-w-5 bg-foreground/10 px-1.5 tabular-nums">
              {counts[status]}
            </Badge>
          </TabsTrigger>
        ))}
      </TabsList>
    </div>
  )
}
