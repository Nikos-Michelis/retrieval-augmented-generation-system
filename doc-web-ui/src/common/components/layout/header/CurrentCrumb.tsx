import { BreadcrumbItem } from '@/common/components/ui/breadcrumb'
import { APP_NAME } from '@/common/utils/appName'

/** The current page, which is also the title of the page and of the browser tab. */
export function CurrentCrumb({ title }: { title: string }) {
  return (
    <BreadcrumbItem className="min-w-0">
      <title>{`${title} · ${APP_NAME}`}</title>
      <h1 aria-current="page" className="truncate font-medium text-foreground">
        {title}
      </h1>
    </BreadcrumbItem>
  )
}
