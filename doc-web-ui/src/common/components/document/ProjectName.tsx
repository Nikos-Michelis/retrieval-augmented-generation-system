import { GENERAL_ID } from '@/common/api/projects'
import { useProjects } from '@/common/hooks/useProjects'

export function ProjectName({ projectId }: { projectId: string | null | undefined }) {
  // For a moment, a document can be here before its new project is.
  return useProjects().find(({ uuid }) => uuid === (projectId ?? GENERAL_ID))?.name
}
