import { XIcon } from 'lucide-react'
import { GENERAL_ID } from '@/common/api/projects'
import { Button } from '@/common/components/ui/button'
import { useProject } from '@/common/hooks/useProjects'
import { projectTopic } from '../api/history'
import { useDocumentView } from '../hooks/useDocumentView'
import { Chat } from './chat/Chat'
import { ProjectDetails } from './details/ProjectDetails'
import { ProjectDocuments } from './details/ProjectDocuments'
import { ViewBar } from './shared/ViewBar'
import { Workspace } from './shared/Workspace'
import { DocumentViewer } from './viewer/DocumentViewer'

export function ProjectWorkspace({ projectId }: { projectId: string }) {
  const project = useProject(projectId)
  const { name, questions } = project
  const { view, setView, target, openSource, close } = useDocumentView(null)

  const isGeneral = projectId === GENERAL_ID

  return (
    <Workspace
      isViewerInFront={view === 'document'}
      areDetailsInFront={view === 'details'}
      details={<ProjectDetails project={project} isInFront={view === 'details'} />}
      bar={<ViewBar view={view} onChange={setView} isProject />}
      chat={
        <Chat
          topic={projectTopic(projectId)}
          title={name}
          greeting={
            isGeneral ? 'What do you want to find in the general documents?' : `What do you want to know about ${name}?`
          }
          note={isGeneral ? undefined : 'Also searches the general documents.'}
          starters={questions}
          showFileNames
          onOpenSource={openSource}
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
        ) : (
          <ProjectDocuments project={project} />
        )
      }
    />
  )
}
