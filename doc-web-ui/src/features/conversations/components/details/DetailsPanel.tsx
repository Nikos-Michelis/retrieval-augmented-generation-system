import type { ReactNode } from 'react'
import { cn } from '@/common/utils/cn'
import { DocumentSketch } from './DocumentSketch'

type Props = { name: string; isInFront: boolean; className?: string; children: ReactNode }

/** A strip above the chat and the PDF. On a small screen it takes their place when it is in front. */
export function DetailsPanel({ name, isInFront, className, children }: Props) {
  return (
    <section
      aria-label="Details"
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 border-b px-6 py-3',
        isInFront
          ? 'max-lg:min-h-0 max-lg:flex-1 max-lg:flex-col max-lg:flex-nowrap max-lg:justify-start max-lg:gap-5 max-lg:overflow-y-auto max-lg:border-b-0 max-lg:p-4 motion-safe:max-lg:animate-view-in'
          : 'max-lg:hidden',
        className,
      )}
    >
      <div className="flex flex-col items-center gap-2 lg:hidden">
        <DocumentSketch />
        {/* The header often has room for only the start of the name. */}
        <h2 className="text-center text-lg font-semibold wrap-anywhere">{name}</h2>
      </div>
      {children}
    </section>
  )
}
