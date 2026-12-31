import { NavLink, useLocation } from 'react-router'
import { SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/common/components/ui/sidebar'
import { scopeOf } from '@/features/conversations/api/history'
import { useConversations } from '@/features/conversations/context/ConversationsContext'
import { SidebarSection } from './SidebarSection'

export function DocumentHistory() {
  const { conversations } = useConversations()
  const { pathname } = useLocation()
  const { setOpenMobile } = useSidebar()
  const documents = conversations.filter(({ topic }) => scopeOf(topic).documentId)

  if (documents.length === 0) return null

  return (
    <SidebarSection title="Recents">
      {documents.map(({ topic, title, turns }) => (
        <SidebarMenuItem key={topic}>
          <SidebarMenuButton asChild isActive={pathname === `/documents/${topic}`} className="h-auto touch:h-auto">
            <NavLink to={`/documents/${topic}`} onClick={() => setOpenMobile(false)}>
              <span className="grid min-w-0 gap-0.5">
                <span className="truncate">{title}</span>
                <span className="truncate text-xs font-normal text-muted-foreground">{turns.at(-1)?.question}</span>
              </span>
            </NavLink>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarSection>
  )
}
