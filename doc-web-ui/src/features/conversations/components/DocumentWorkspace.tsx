import { useDocument } from '@/common/hooks/useDocument'
import { useDocumentView } from '../hooks/useDocumentView'
import { DocumentChat } from './chat/DocumentChat'
import { Details } from './details/Details'
import { ViewBar } from './shared/ViewBar'
import { Workspace } from './shared/Workspace'
import { DocumentViewer } from './viewer/DocumentViewer'

export function DocumentWorkspace({ documentId }: { documentId: string }) {
  const document = useDocument(documentId)
  const { view, setView, target, openSource } = useDocumentView({ documentId, fileName: document.fileName, page: 1 })

  return (
    <Workspace
      isViewerInFront={view === 'document'}
      areDetailsInFront={view === 'details'}
      details={<Details document={document} isInFront={view === 'details'} />}
      chat={<DocumentChat document={document} onOpenSource={openSource} />}
      viewer={target ? <DocumentViewer target={target} /> : null}
      bar={<ViewBar view={view} onChange={setView} />}
    />
  )
}
