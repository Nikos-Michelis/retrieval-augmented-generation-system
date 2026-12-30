import { PlusIcon } from 'lucide-react'
import { DialogTrigger } from '../ui/dialog'
import { SidebarGroupAction, useSidebar } from '../ui/sidebar'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip'
import { NewProjectDialog } from './NewProjectDialog'

/** The "+" beside the projects in the sidebar. */
export function NewProjectAction() {
  const { setOpenMobile } = useSidebar()

  return (
    <NewProjectDialog onCreated={() => setOpenMobile(false)}>
      <Tooltip>
        <TooltipTrigger
          asChild
          onFocus={(event) => {
            // Without this, the tooltip opens when the form closes and the focus returns here.
            if (!event.currentTarget.matches(':focus-visible')) event.preventDefault()
          }}
        >
          <DialogTrigger asChild>
            <SidebarGroupAction aria-label="New project">
              <PlusIcon />
            </SidebarGroupAction>
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent side="right">New project</TooltipContent>
      </Tooltip>
    </NewProjectDialog>
  )
}
