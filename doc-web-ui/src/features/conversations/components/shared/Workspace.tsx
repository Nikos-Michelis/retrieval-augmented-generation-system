import type { ReactNode } from 'react'
import { cn } from '@/common/utils/cn'

type Props = {
  details?: ReactNode
  chat: ReactNode
  viewer: ReactNode
  /** At the bottom of a small screen. */
  bar?: ReactNode
  isViewerInFront: boolean
  areDetailsInFront?: boolean
}

/** Fills the screen below the header: the chat, with the PDF beside it, or in its place on a small screen. */
export function Workspace({ details, chat, viewer, bar, isViewerInFront, areDetailsInFront }: Props) {
  return (
    <div className="-m-4 flex h-[calc(100svh-3rem)] flex-col md:h-[calc(100svh-4rem)] lg:-m-6">
      {details}
      <div
        className={cn('flex min-h-0 flex-1 motion-safe:max-lg:animate-view-in', areDetailsInFront && 'max-lg:hidden')}
      >
        <div className={cn('min-w-0 flex-1 flex-col lg:flex', viewer && isViewerInFront ? 'hidden' : 'flex')}>
          {chat}
        </div>
        {viewer ? (
          <div className={cn('min-w-0 flex-1 flex-col lg:flex lg:border-l', isViewerInFront ? 'flex' : 'hidden')}>
            {viewer}
          </div>
        ) : null}
      </div>
      {bar}
    </div>
  )
}
