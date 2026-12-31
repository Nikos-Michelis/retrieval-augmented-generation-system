import type { Document } from '@/common/api/documents'
import { useDocumentActions } from '@/common/hooks/useDocumentActions'
import { ActionButton } from './ActionButton'
import { DocumentDialogs } from './DocumentDialogs'

/** The actions as buttons, for the page of the document. On a small screen they are tiles with a title. */
export function DocumentActions({ document }: { document: Document }) {
  const { actions, retryError, dialogs } = useDocumentActions(document)

  return (
    <section
      aria-label="Actions"
      className="flex flex-wrap items-center gap-2 max-lg:w-full max-lg:flex-col max-lg:flex-nowrap max-lg:items-stretch"
    >
      <h3 className="px-1 text-sm font-medium lg:hidden">Actions</h3>
      {retryError ? (
        <p role="alert" className="text-sm text-destructive">
          {retryError}
        </p>
      ) : null}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(5rem,1fr))] gap-2 lg:contents">
        {actions.map((action) => (
          <ActionButton key={action.label} action={action} isTile />
        ))}
      </div>
      <DocumentDialogs document={document} {...dialogs} />
    </section>
  )
}
