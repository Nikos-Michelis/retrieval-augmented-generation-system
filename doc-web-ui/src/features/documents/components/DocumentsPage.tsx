import { AsyncBoundary } from '@/common/components/feedback/AsyncBoundary'
import { ProcessingCard } from './chart/ProcessingCard'
import { PageSkeleton } from './PageSkeleton'
import { SummaryCards } from './summary/SummaryCards'
import { DocumentsTable } from './table/DocumentsTable'

export function DocumentsPage() {
  // One boundary: the cards, the chart and the table read the same list.
  return (
    <AsyncBoundary fallback={<PageSkeleton />}>
      <SummaryCards />
      <ProcessingCard />
      <DocumentsTable />
    </AsyncBoundary>
  )
}
