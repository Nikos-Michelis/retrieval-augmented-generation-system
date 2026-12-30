import type { ReactNode } from 'react'
import { BreadcrumbItem } from '@/common/components/ui/breadcrumb'

/** The current page, which is also the title of the page. */
export function CurrentCrumb({ children }: { children: ReactNode }) {
  return (
    <BreadcrumbItem className="min-w-0">
      <h1 aria-current="page" className="truncate font-medium text-foreground">
        {children}
      </h1>
    </BreadcrumbItem>
  )
}
