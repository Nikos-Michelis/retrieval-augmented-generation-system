import type { ReactNode } from 'react'
import { AsyncBoundary } from '@/common/components/feedback/AsyncBoundary'
import { PageLoader } from '@/common/components/feedback/PageLoader'
import type { ViewerTarget } from '../../hooks/useViewer'
import { Preview } from './Preview'

export function DocumentViewer({ target, actions }: { target: ViewerTarget; actions: ReactNode }) {
  return (
    <section aria-label="Document" className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-11 shrink-0 items-center gap-2 border-b px-4">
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
