import { ChevronRightIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu } from '@/common/components/ui/sidebar'
import { useSidebarSection } from '@/common/hooks/useSidebarSection'

type Props = { title: string; action?: ReactNode; children: ReactNode }

/** A list of links under a heading that opens and closes it. */
export function SidebarSection({ title, action, children }: Props) {
  const { isOpen, toggle } = useSidebarSection(title)

  return (
    <SidebarGroup>
      <SidebarGroupLabel asChild>
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={toggle}
          className="w-fit gap-1 hover:text-sidebar-foreground"
        >
          {title}
          <ChevronRightIcon
            aria-hidden="true"
            className={`size-3.5! motion-safe:transition-transform ${isOpen ? 'rotate-90' : ''}`}
          />
        </button>
      </SidebarGroupLabel>
      {action}
      {isOpen ? (
        <SidebarGroupContent>
          <nav aria-label={title}>
            <SidebarMenu>{children}</SidebarMenu>
          </nav>
        </SidebarGroupContent>
      ) : null}
    </SidebarGroup>
  )
}
