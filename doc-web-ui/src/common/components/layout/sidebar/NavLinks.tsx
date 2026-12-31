import { NavLink, useLocation } from 'react-router'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/common/components/ui/sidebar'
import { isCurrent, type NavItem } from '../navItems'

export function NavLinks({ label, items }: { label: string; items: NavItem[] }) {
  const { pathname } = useLocation()
  const { setOpenMobile } = useSidebar()

  return (
    <nav aria-label={label}>
      <SidebarMenu>
        {items.map((item) => (
          <SidebarMenuItem key={item.to}>
            <SidebarMenuButton asChild isActive={isCurrent(item, pathname)}>
              <NavLink to={item.to} onClick={() => setOpenMobile(false)}>
                <item.Icon />
                {item.label}
              </NavLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </nav>
  )
}
