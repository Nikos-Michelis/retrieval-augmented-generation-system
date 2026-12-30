import { useSuspenseQuery } from '@tanstack/react-query'
import { documentsQuery } from '@/common/api/documents'
import { useFilters } from '@/common/hooks/useFilters'
import { processingByDay } from '../utils/processingByDay'

export const RANGES = ['90', '30', '7'] as const

export function useProcessing() {
  const { data } = useSuspenseQuery(documentsQuery)
  const [range, setRange] = useFilters('days', RANGES)
  const days = processingByDay(data, Number(range))
  const ready = days.reduce((sum, day) => sum + day.ready, 0)
  const failed = days.reduce((sum, day) => sum + day.failed, 0)
  const finished = ready + failed

  return {
    range,
    setRange,
    days,
    ready,
    failed,
    successRate: finished === 0 ? null : Math.round((100 * ready) / finished),
  }
}
