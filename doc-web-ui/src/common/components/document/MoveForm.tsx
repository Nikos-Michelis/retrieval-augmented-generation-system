import type { Document } from '@/common/api/documents'
import { useMoveDocument } from '@/common/hooks/useMoveDocument'
import { FormFooter } from './FormFooter'
import { ProjectField } from './ProjectField'

export function MoveForm({ document, onDone }: { document: Document; onDone: () => void }) {
  const { field, submit, isPending, error } = useMoveDocument(document, onDone)

  return (
    <form onSubmit={submit} className="grid gap-5">
      <ProjectField field={field} />
      <FormFooter error={error} isPending={isPending} label="Save" pendingLabel="Saving…" />
    </form>
  )
}
