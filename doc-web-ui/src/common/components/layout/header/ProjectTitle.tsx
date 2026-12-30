import { useProject } from '@/common/hooks/useProjects'

export function ProjectTitle({ projectId }: { projectId: string }) {
  return useProject(projectId).name
}
