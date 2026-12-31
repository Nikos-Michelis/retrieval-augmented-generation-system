import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/common/components/ui/select'
import { STATUS_FILTERS } from '../../hooks/useDocuments'
import { STATUS_LABELS, type StatusFilter } from '../../utils/statusLabels'

type Props = { value: string; onChange: (status: string) => void; counts: Record<StatusFilter, number> }

/** The status tabs as one dropdown, for where the tabs don't fit. */
export function StatusSelect({ value, onChange, counts }: Props) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        aria-label="Filter by status"
        className="max-w-full grow @2xl/main:grow-0 @min-[58rem]/main:hidden"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {STATUS_FILTERS.map((status) => (
          <SelectItem key={status} value={status}>
            {STATUS_LABELS[status]} <span className="text-muted-foreground tabular-nums">{counts[status]}</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
