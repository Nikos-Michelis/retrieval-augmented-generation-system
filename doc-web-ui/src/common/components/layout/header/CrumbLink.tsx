import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator } from '@/common/components/ui/breadcrumb'

type Props = { to: string; className?: string; children: ReactNode }

/** A page above the current one, and the arrow after it. */
export function CrumbLink({ to, className = '', children }: Props) {
  return (
    <>
      <BreadcrumbItem className={`shrink-0 ${className}`}>
        <BreadcrumbLink asChild>
          <Link to={to} className="block max-w-32 truncate touch:py-3 sm:max-w-60">
            {children}
          </Link>
        </BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator className={className} />
    </>
  )
}
