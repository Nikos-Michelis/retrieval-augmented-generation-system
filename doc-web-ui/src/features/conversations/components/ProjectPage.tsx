import { useParams } from 'react-router'
import { ProjectWorkspace } from './ProjectWorkspace'

export function ProjectPage() {
  const { projectId = '' } = useParams()
  // The key closes the PDF of the last project.
  return <ProjectWorkspace key={projectId} projectId={projectId} />
}
