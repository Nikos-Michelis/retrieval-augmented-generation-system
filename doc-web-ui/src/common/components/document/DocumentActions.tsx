import type { Document } from '@/common/api/documents'
import { useDocumentActions } from '@/common/hooks/useDocumentActions'
import { ActionButton } from './ActionButton'
import { DocumentDialogs } from './DocumentDialogs'

/** The actions as buttons, for the page of the document. */
export function DocumentActions({ document }: { document: Document }) {
  const { actions, retryError, dialogs } = useDocumentActions(document)

  return (
    <div className="flex flex-wrap items-center gap-2">
      {retryError ? (
        <p role="alert" className="text-sm text-destructive">
          {retryError}
        </p>
      ) : null}
      {actions.map((action) => (
        <ActionButton key={action.label} action={action} />
      ))}
      <DocumentDialogs document={document} {...dialogs} />
    </div>
  )
}
