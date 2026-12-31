import { ToggleGroup, ToggleGroupItem } from '@/common/components/ui/toggle-group'
import { RANGES } from '../../hooks/useProcessing'

type Range = (typeof RANGES)[number]
type Props = { value: Range; onChange: (value: Range) => void }

const LABELS: Record<Range, string> = { 90: 'Last 3 months', 30: 'Last 30 days', 7: 'Last 7 days' }

export function RangeFilter({ value, onChange }: Props) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      size="sm"
      aria-label="Period"
      className="max-w-full"
      value={value}
      onValueChange={(next) => {
        const range = RANGES.find((option) => option === next)
        if (range) onChange(range)
      }}
    >
      {RANGES.map((range) => (
        <ToggleGroupItem key={range} value={range} className="shrink whitespace-normal max-sm:px-2">
          {LABELS[range]}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
