import { BellIcon, CircleUserIcon, EllipsisVerticalIcon, LogOutIcon } from 'lucide-react'
import { Link } from 'react-router'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/common/components/ui/dropdown-menu'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/common/components/ui/sidebar'
import { UserAvatar } from '@/common/components/user/UserAvatar'
import { useAuth, type AuthUser } from '@/features/auth/context/AuthContext'

export function UserMenu({ user }: { user: AuthUser }) {
  const { signOut } = useAuth()
  const { isMobile, setOpenMobile } = useSidebar()

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size="lg">
              <span className="sr-only">Open user menu</span>
              <UserAvatar name={user.name} />
              <span className="truncate font-medium">{user.name}</span>
              <EllipsisVerticalIcon className="ml-auto" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="min-w-48" side={isMobile ? 'top' : 'right'} align="end">
            <DropdownMenuItem asChild onSelect={() => setOpenMobile(false)}>
              <Link to="/settings/account">
                <CircleUserIcon />
                Account
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild onSelect={() => setOpenMobile(false)}>
              <Link to="/settings/notifications">
                <BellIcon />
                Notifications
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={signOut}>
              <LogOutIcon />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
