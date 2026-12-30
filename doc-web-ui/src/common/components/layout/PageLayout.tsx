import { Outlet, ScrollRestoration } from 'react-router'
import { SidebarInset, SidebarProvider } from '@/common/components/ui/sidebar'
import { useAuth } from '@/features/auth/context/AuthContext'
import { ConversationsProvider } from '@/features/conversations/context/ConversationsContext'
import { AsyncBoundary } from '../feedback/AsyncBoundary'
import { PageLoader } from '../feedback/PageLoader'
import { Header } from './header/Header'
import { PublicHeader } from './header/PublicHeader'
import { AppSidebar } from './sidebar/AppSidebar'

export function PageLayout() {
  const { user } = useAuth()
  const page = (
    <>
      <AsyncBoundary fallback={<PageLoader />}>
        <Outlet />
      </AsyncBoundary>
      {/* Opens a new page at its top, and returns to the old position on Back. */}
      <ScrollRestoration />
    </>
  )

  if (!user) {
    return (
      <div className="flex min-h-svh flex-col">
        <PublicHeader />
        <main className="flex flex-1 flex-col p-4 lg:p-6">{page}</main>
      </div>
    )
  }

  return (
    <AsyncBoundary fallback={<PageLoader />}>
      <ConversationsProvider>
        <SidebarProvider>
          <AppSidebar user={user} />
          <SidebarInset className="min-w-0">
            <Header />
            <div className="@container/main flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">{page}</div>
          </SidebarInset>
        </SidebarProvider>
      </ConversationsProvider>
    </AsyncBoundary>
  )
}
