import { CircleCheckIcon, CircleXIcon, FilesIcon, LoaderCircleIcon } from 'lucide-react'
import { formatSize } from '@/common/utils/formatSize'
import { useSummary } from '../../hooks/useSummary'
import { SummaryCard } from './SummaryCard'

export function SummaryCards() {
  const { counts, total, totalBytes } = useSummary()

  return (
    <section aria-label="Summary" className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      <SummaryCard
        label="Latest documents"
        value={total}
        note={`${formatSize(totalBytes)} in total`}
        Icon={FilesIcon}
      />
      <SummaryCard label="Ready" value={counts.READY} note="Can be searched" Icon={CircleCheckIcon} />
      <SummaryCard
        label="In progress"
        value={counts.PENDING + counts.PROCESSING}
        note={`${counts.PENDING} pending, ${counts.PROCESSING} processing`}
        Icon={LoaderCircleIcon}
      />
      <SummaryCard label="Failed" value={counts.FAILED} note="Could not be processed" Icon={CircleXIcon} />
    </section>
  )
}
