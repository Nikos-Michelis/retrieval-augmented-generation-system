import { Suspense } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { hasProjects } from '@/common/api/projects'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  useSidebar,
} from '@/common/components/ui/sidebar'
import type { AuthUser } from '@/features/auth/context/AuthContext'
import { HomeLink } from '../HomeLink'
import { MORE_ITEMS, NAV_ITEMS } from '../navItems'
import { DocumentHistory } from './DocumentHistory'
import { NavLinks } from './NavLinks'
import { ProjectNav } from './ProjectNav'
import { UserMenu } from './UserMenu'

export function AppSidebar({ user }: { user: AuthUser }) {
  const { setOpenMobile } = useSidebar()

  return (
    <Sidebar variant="inset">
      <SidebarHeader>
        <HomeLink onClick={() => setOpenMobile(false)} />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <NavLinks label="Main" items={NAV_ITEMS} />
          </SidebarGroupContent>
        </SidebarGroup>
        {hasProjects ? (
          <ErrorBoundary fallback={null}>
            <Suspense>
              <ProjectNav />
            </Suspense>
          </ErrorBoundary>
        ) : null}
        <DocumentHistory />
      </SidebarContent>
      <SidebarFooter>
        <NavLinks label="More" items={MORE_ITEMS} />
        <UserMenu user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
