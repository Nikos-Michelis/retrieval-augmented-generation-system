import { XIcon } from 'lucide-react'
import { isDemo } from '@/common/api/client'
import { Button } from '@/common/components/ui/button'
import { ALL_DOCUMENTS } from '../api/history'
import { useViewer } from '../hooks/useViewer'
import { Chat } from './chat/Chat'
import { Workspace } from './shared/Workspace'
import { DocumentViewer } from './viewer/DocumentViewer'

export function AllDocumentsPage() {
  const { target, open, close, isInFront } = useViewer(null)

  return (
    <Workspace
      isViewerInFront={isInFront}
      chat={
        <Chat
          topic={ALL_DOCUMENTS}
          title="All documents"
          greeting="What do you want to find in the documents?"
          note={isDemo ? undefined : 'Each question is answered on its own, without the earlier messages.'}
          showFileNames
          onOpenSource={open}
        />
      }
      viewer={
        target ? (
          <DocumentViewer
            target={target}
            actions={
              <Button variant="ghost" size="icon-sm" aria-label="Close document" onClick={close}>
                <XIcon />
              </Button>
            }
          />
        ) : null
      }
    />
  )
}
