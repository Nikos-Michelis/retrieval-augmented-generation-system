import { RefreshCwIcon, RotateCwIcon, Trash2Icon } from 'lucide-react'
import { canChangeDocuments, type Document, type DocumentStatus } from '@/common/api/documents'
import { useConfirmedAction } from '@/common/hooks/useConfirmedAction'
import { useDocumentChanges } from '@/common/hooks/useDocumentChanges'

const count = (documents: Document[]): string => `${documents.length} document${documents.length === 1 ? '' : 's'}`

/** Each action takes only the selected documents it fits, and is left out when there are none. */
export function useBulkActions(selected: Document[], clear: () => void) {
  const changes = useDocumentChanges()
  const withStatus = (status: DocumentStatus) => selected.filter((document) => document.status === status)
  const ready = withStatus('READY')
  const failed = withStatus('FAILED')

  async function change(documents: Document[], run: (ids: string[]) => Promise<void>): Promise<void> {
    await run(documents.map(({ id }) => id))
    clear()
  }

  const reembed = useConfirmedAction(() => change(ready, changes.reprocess))
  const retry = useConfirmedAction(() => change(failed, changes.reprocess))
  const remove = useConfirmedAction(() => change(selected, changes.remove))

  const reason = (verb: string): string | null => (canChangeDocuments ? null : `The API cannot ${verb} documents yet.`)

  return [
    {
      name: 'Re-embed',
      Icon: RefreshCwIcon,
      documents: ready,
      confirmation: reembed,
      disabledReason: reason('re-embed'),
      title: `Re-embed ${count(ready)}?`,
      text: 'Only the ready documents of your selection are processed again. This takes some time and costs a little. You cannot ask about them until they are ready.',
      pendingLabel: 'Starting…',
    },
    {
      name: 'Retry',
      Icon: RotateCwIcon,
      documents: failed,
      confirmation: retry,
      disabledReason: reason('retry'),
      title: `Retry ${count(failed)}?`,
      text: 'Only the failed documents of your selection are processed again.',
      pendingLabel: 'Starting…',
    },
    {
      name: 'Delete',
      Icon: Trash2Icon,
      isDelete: true,
      documents: selected,
      confirmation: remove,
      disabledReason: reason('delete'),
      title: `Delete ${count(selected)}?`,
      text: 'The selected documents and your conversations about them will be deleted. This cannot be undone.',
      pendingLabel: 'Deleting…',
    },
  ].filter(({ documents }) => documents.length > 0)
}
