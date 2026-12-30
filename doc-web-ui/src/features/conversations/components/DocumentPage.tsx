import { useParams } from 'react-router'
import { DocumentWorkspace } from './DocumentWorkspace'

export function DocumentPage() {
  const { documentId = '' } = useParams()
  // The key starts the PDF at page 1 again for another document.
  return <DocumentWorkspace key={documentId} documentId={documentId} />
}
