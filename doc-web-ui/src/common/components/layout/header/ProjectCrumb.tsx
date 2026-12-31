import { useProject } from '@/common/hooks/useProjects'
import { CurrentCrumb } from './CurrentCrumb'

export function ProjectCrumb({ projectId }: { projectId: string }) {
  return <CurrentCrumb title={useProject(projectId).name} />
}
