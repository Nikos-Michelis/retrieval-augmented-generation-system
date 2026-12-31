import type { ReactNode } from 'react'
import { AsyncBoundary } from '@/common/components/feedback/AsyncBoundary'
import { PageLoader } from '@/common/components/feedback/PageLoader'
import { cn } from '@/common/utils/cn'
import type { ViewerTarget } from '../../hooks/useViewer'
import { Preview } from './Preview'

/** Without actions, a small screen shows no bar: the header has the name of the document already. */
export function DocumentViewer({ target, actions }: { target: ViewerTarget; actions?: ReactNode }) {
  return (
    <section aria-label="Document" className="flex min-h-0 flex-1 flex-col">
      <div className={cn('flex h-11 shrink-0 items-center gap-2 border-b px-4', !actions && 'max-lg:hidden')}>
        <h2 className="truncate text-sm font-medium">
          {target.fileName}, page {target.page}
        </h2>
        <div className="ml-auto flex shrink-0">{actions}</div>
      </div>
      <AsyncBoundary fallback={<PageLoader />}>
        <Preview target={target} />
      </AsyncBoundary>
    </section>
  )
}
