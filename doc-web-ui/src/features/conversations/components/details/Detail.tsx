import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/common/utils/cn'

type Props = { label: string; Icon: LucideIcon; className?: string; children: ReactNode }

/** A label with its value. On a small screen it is a tile with an icon. */
export function Detail({ label, Icon, className, children }: Props) {
  return (
    <div
      className={cn(
        'flex flex-col gap-1 max-lg:min-w-0 max-lg:rounded-2xl max-lg:border max-lg:bg-card max-lg:px-3 max-lg:py-2.5',
        className,
      )}
    >
      <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon aria-hidden="true" className="size-3.5 shrink-0 lg:hidden" />
        {label}
      </dt>
      <dd className="flex min-h-6 items-center max-lg:font-medium">{children}</dd>
    </div>
  )
}
