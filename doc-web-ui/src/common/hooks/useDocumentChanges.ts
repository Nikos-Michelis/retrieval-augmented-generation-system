import { useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router'
import { useConversations } from '@/features/conversations/context/ConversationsContext'
import { deleteDocument, documentQuery, documentsQuery, reprocessDocument } from '../api/documents'
import { MessageError } from '../api/errorMessage'

/** Changes every document it can. One that fails does not stop the others. */
async function changeAll(ids: string[], change: (id: string) => Promise<void>) {
  const results = await Promise.allSettled(ids.map(change))
  const changed = ids.filter((_, index) => results[index]?.status === 'fulfilled')

  function throwFailures(): void {
    const failure = results.find((result) => result.status === 'rejected')
    if (!failure) return
    if (ids.length === 1) throw failure.reason
    throw new MessageError(`${ids.length - changed.length} of ${ids.length} documents failed. Please try again.`)
  }

  return { changed, throwFailures }
}

export function useDocumentChanges() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { forget } = useConversations()

  async function reprocess(ids: string[]): Promise<void> {
    const { throwFailures } = await changeAll(ids, reprocessDocument)
    await queryClient.invalidateQueries({ queryKey: documentsQuery.queryKey })
    throwFailures()
  }

  async function remove(ids: string[]): Promise<void> {
    const { changed, throwFailures } = await changeAll(ids, deleteDocument)
    // Leave the page of a deleted document first: its queries would ask for a document that is gone.
    if (changed.some((id) => pathname === `/documents/${id}`)) await navigate('/documents', { replace: true })
    queryClient.setQueryData(documentsQuery.queryKey, (current) => current?.filter(({ id }) => !changed.includes(id)))
    for (const id of changed) {
      queryClient.removeQueries({ queryKey: documentQuery(id).queryKey })
      forget(id)
    }
    void queryClient.invalidateQueries({ queryKey: documentsQuery.queryKey, exact: true })
    throwFailures()
  }

  return { reprocess, remove }
}
