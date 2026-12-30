import type { ReactNode } from 'react'
import { useDialog } from '@/common/hooks/useDialog'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog'
import { NewProjectForm } from './NewProjectForm'

/** The children hold the DialogTrigger that opens the form. */
export function NewProjectDialog({ children, onCreated }: { children: ReactNode; onCreated?: () => void }) {
  const { isOpen, setIsOpen, finish } = useDialog(onCreated)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      {children}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New project</DialogTitle>
          <DialogDescription>It starts empty. You add its guides next.</DialogDescription>
        </DialogHeader>
        <NewProjectForm onCreated={finish} />
      </DialogContent>
    </Dialog>
  )
}
