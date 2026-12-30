import { Button } from '@/common/components/ui/button'
import { useDocument } from '@/common/hooks/useDocument'
import { useViewer } from '../hooks/useViewer'
import { DocumentChat } from './chat/DocumentChat'
import { Details } from './details/Details'
import { Workspace } from './shared/Workspace'
import { DocumentViewer } from './viewer/DocumentViewer'

export function DocumentWorkspace({ documentId }: { documentId: string }) {
  const document = useDocument(documentId)
  const { target, open, isInFront, setIsInFront } = useViewer({ documentId, fileName: document.fileName, page: 1 })

  return (
    <Workspace
      isViewerInFront={isInFront}
      details={<Details document={document} />}
      chat={
        <>
          <div className="flex justify-end border-b p-2 lg:hidden">
            <Button variant="outline" size="sm" onClick={() => setIsInFront(true)}>
              Show PDF
            </Button>
          </div>
          <DocumentChat document={document} onOpenSource={open} />
        </>
      }
      viewer={
        target ? (
          <DocumentViewer
            target={target}
            actions={
              <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setIsInFront(false)}>
                Show conversation
              </Button>
            }
          />
        ) : null
      }
    />
  )
}
