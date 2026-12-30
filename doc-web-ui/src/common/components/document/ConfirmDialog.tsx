import type { useConfirmedAction } from '@/common/hooks/useConfirmedAction'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../ui/alert-dialog'
import { Button } from '../ui/button'

type Props = {
  action: ReturnType<typeof useConfirmedAction>
  title: string
  text: string
  label: string
  pendingLabel: string
  onCloseAutoFocus?: (event: Event) => void
}

export function ConfirmDialog({ action, title, text, label, pendingLabel, onCloseAutoFocus }: Props) {
  return (
    <AlertDialog open={action.isOpen} onOpenChange={action.changeOpen}>
      <AlertDialogContent onCloseAutoFocus={onCloseAutoFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle className="break-all">{title}</AlertDialogTitle>
          <AlertDialogDescription>{text}</AlertDialogDescription>
        </AlertDialogHeader>
        {action.error ? (
          <p role="alert" className="text-sm text-destructive">
            {action.error}
          </p>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={action.isPending}>Cancel</AlertDialogCancel>
          <Button disabled={action.isPending} onClick={action.confirm}>
            {action.isPending ? pendingLabel : label}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
