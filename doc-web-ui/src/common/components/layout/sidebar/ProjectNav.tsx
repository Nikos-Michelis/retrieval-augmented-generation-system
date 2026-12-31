import { FolderIcon } from 'lucide-react'
import { NavLink, useLocation } from 'react-router'
import { NewProjectAction } from '@/common/components/project/NewProjectAction'
import { SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/common/components/ui/sidebar'
import { useProjects } from '@/common/hooks/useProjects'
import { SidebarSection } from './SidebarSection'

export function ProjectNav() {
  const projects = useProjects()
  const { pathname } = useLocation()
  const { setOpenMobile } = useSidebar()

  return (
    <SidebarSection title="Projects" action={<NewProjectAction />}>
      {projects.map(({ uuid, name }) => (
        <SidebarMenuItem key={uuid}>
          <SidebarMenuButton asChild isActive={pathname === `/projects/${uuid}`}>
            <NavLink to={`/projects/${uuid}`} onClick={() => setOpenMobile(false)}>
              <FolderIcon />
              <span className="truncate">{name}</span>
            </NavLink>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarSection>
  )
}
