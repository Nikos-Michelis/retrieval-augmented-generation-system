import { XIcon } from 'lucide-react'
import { GENERAL_ID } from '@/common/api/projects'
import { Button } from '@/common/components/ui/button'
import { useProject } from '@/common/hooks/useProjects'
import { projectTopic } from '../api/history'
import { useViewer } from '../hooks/useViewer'
import { Chat } from './chat/Chat'
import { ProjectDocuments } from './details/ProjectDocuments'
import { Workspace } from './shared/Workspace'
import { DocumentViewer } from './viewer/DocumentViewer'

export function ProjectWorkspace({ projectId }: { projectId: string }) {
  const { name, description, questions, documents } = useProject(projectId)
  const { target, open, close, isInFront, setIsInFront } = useViewer(null)

  const isGeneral = projectId === GENERAL_ID

  return (
    <Workspace
      isViewerInFront={isInFront}
      chat={
        <>
          <div className="flex justify-end border-b p-2 lg:hidden">
            <Button variant="outline" size="sm" onClick={() => setIsInFront(true)}>
              Show documents
            </Button>
          </div>
          <Chat
            topic={projectTopic(projectId)}
            title={name}
            greeting={
              isGeneral
                ? 'What do you want to find in the general documents?'
                : `What do you want to know about ${name}?`
            }
            note={isGeneral ? undefined : 'Also searches the general documents.'}
            starters={questions}
            showFileNames
            onOpenSource={open}
          />
        </>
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
        ) : (
          <ProjectDocuments
            projectId={projectId}
            description={description}
            documents={documents}
            onShowConversation={() => setIsInFront(false)}
          />
        )
      }
    />
  )
}
