import { useLocation } from 'react-router'
import { hasNotifications } from '@/common/api/notifications'
import { NotificationBell } from '@/common/components/notifications/NotificationBell'
import { Separator } from '@/common/components/ui/separator'
import { SidebarTrigger } from '@/common/components/ui/sidebar'
import { ThemeToggle } from '../ThemeToggle'
import { HeaderBreadcrumb } from './HeaderBreadcrumb'

export function Header() {
  const { pathname } = useLocation()

  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4 lg:px-6">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mx-1 data-[orientation=vertical]:h-4" />
      {/* The home page has its own title, and nothing above it. */}
      {pathname === '/' ? null : <HeaderBreadcrumb />}
      <div className="ml-auto flex items-center gap-2">
        {hasNotifications ? <NotificationBell /> : null}
        <ThemeToggle />
      </div>
    </header>
  )
}
