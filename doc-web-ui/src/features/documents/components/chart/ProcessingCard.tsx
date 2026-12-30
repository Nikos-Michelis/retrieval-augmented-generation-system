import { Card, CardContent, CardDescription, CardTitle } from '@/common/components/ui/card'
import { useProcessing } from '../../hooks/useProcessing'
import { ProcessingChart } from './ProcessingChart'
import { RangeFilter } from './RangeFilter'

export function ProcessingCard() {
  const { range, setRange, days, ready, failed, successRate } = useProcessing()

  return (
    <section aria-label="Processing results">
      <Card className="gap-4 py-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4 px-6">
          <div className="flex flex-col gap-2">
            <CardTitle>{successRate === null ? 'No finished documents' : `${successRate}% succeeded`}</CardTitle>
            <CardDescription>By upload day, from the latest 50 documents</CardDescription>
          </div>
          <RangeFilter value={range} onChange={setRange} />
        </div>
        <CardContent className="flex flex-col gap-3 px-2 sm:px-6">
          {successRate === null ? (
            <p className="flex h-[250px] items-center justify-center text-sm text-muted-foreground">
              No document of this period has finished processing.
            </p>
          ) : (
            <ProcessingChart days={days} />
          )}
          <ul className="flex justify-center gap-6 text-sm">
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2.5 rounded-[2px] bg-green-600 dark:bg-[#00b84a]" />
              {ready} ready
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2.5 rounded-[2px] bg-red-700 dark:bg-red-600" />
              {failed} failed
            </li>
          </ul>
        </CardContent>
      </Card>
    </section>
  )
}
