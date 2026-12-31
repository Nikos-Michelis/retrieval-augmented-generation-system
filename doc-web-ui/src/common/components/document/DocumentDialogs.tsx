import type { Document } from '@/common/api/documents'
import type { useDocumentActions } from '@/common/hooks/useDocumentActions'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog'
import { ConfirmDialog } from './ConfirmDialog'
import { MoveForm } from './MoveForm'

type Props = ReturnType<typeof useDocumentActions>['dialogs'] & { document: Document }

export function DocumentDialogs({ document, reembed, remove, move, returnFocus }: Props) {
  const { fileName } = document

  return (
    <>
      <Dialog open={move.isOpen} onOpenChange={move.changeOpen}>
        <DialogContent onCloseAutoFocus={returnFocus}>
          <DialogHeader>
            <DialogTitle>Change project</DialogTitle>
            <DialogDescription className="break-all">{fileName}</DialogDescription>
          </DialogHeader>
          <MoveForm document={document} onDone={() => move.changeOpen(false)} />
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        action={reembed}
        title={`Re-embed ${fileName}?`}
        text="The document is processed again, which takes some time and costs a little. You cannot ask about it until it is ready. Your conversation stays."
        label="Re-embed"
        pendingLabel="Starting…"
        onCloseAutoFocus={returnFocus}
      />
      <ConfirmDialog
        action={remove}
        title={`Delete ${fileName}?`}
        text="The document and your conversation about it will be deleted. This cannot be undone."
        label="Delete"
        isDelete
        pendingLabel="Deleting…"
        onCloseAutoFocus={returnFocus}
      />
    </>
  )
}
