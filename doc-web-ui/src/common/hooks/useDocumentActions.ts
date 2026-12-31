import { useMutation } from '@tanstack/react-query'
import { FolderInputIcon, RefreshCwIcon, RotateCwIcon, Trash2Icon, type LucideIcon } from 'lucide-react'
import { useRef, useState } from 'react'
import { canChangeDocuments, type Document } from '../api/documents'
import { errorMessage } from '../api/errorMessage'
import { hasProjects } from '../api/projects'
import { useConfirmedAction } from './useConfirmedAction'
import { useDocumentChanges } from './useDocumentChanges'

export type DocumentAction = {
  label: string
  Icon: LucideIcon
  isDelete?: boolean
  /** Why the action cannot be used now. */
  disabledReason: string | null
  run: () => void
}

/** The actions that fit the status of the document, with Delete last. */
export function useDocumentActions({ id, status }: Document) {
  const [isMoving, setIsMoving] = useState(false)
  const changes = useDocumentChanges()
  const menuButton = useRef<HTMLButtonElement>(null)

  /** The dialog was opened from a menu item that is gone by now, so the focus goes to the button of the menu. */
  function returnFocus(event: Event): void {
    if (!menuButton.current) return
    event.preventDefault()
    menuButton.current.focus()
  }

  const retry = useMutation({ mutationFn: () => changes.reprocess([id]) })
  const reembed = useConfirmedAction(() => changes.reprocess([id]))
  const remove = useConfirmedAction(() => changes.remove([id]))

  const actions: DocumentAction[] = []
  if (status === 'FAILED') {
    const retryingReason = retry.isPending ? 'Retrying…' : null
    actions.push({
      label: 'Retry',
      Icon: RotateCwIcon,
      disabledReason: canChangeDocuments ? retryingReason : 'The API cannot retry a document yet.',
      run: () => retry.mutate(),
    })
  }
  if (status === 'READY') {
    actions.push({
      label: 'Re-embed',
      Icon: RefreshCwIcon,
      disabledReason: canChangeDocuments ? null : 'The API cannot re-embed a document yet.',
      run: () => reembed.changeOpen(true),
    })
  }
  if (hasProjects) {
    actions.push({ label: 'Change project', Icon: FolderInputIcon, disabledReason: null, run: () => setIsMoving(true) })
  }
  actions.push({
    label: 'Delete',
    Icon: Trash2Icon,
    isDelete: true,
    disabledReason: canChangeDocuments ? null : 'The API cannot delete a document yet.',
    run: () => remove.changeOpen(true),
  })

  return {
    actions,
    retryError: retry.error && errorMessage(retry.error),
    menuButton,
    dialogs: { reembed, remove, move: { isOpen: isMoving, changeOpen: setIsMoving }, returnFocus },
  }
}
