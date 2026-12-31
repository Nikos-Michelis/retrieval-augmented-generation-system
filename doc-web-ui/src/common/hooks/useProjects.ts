import { useSuspenseQueries } from '@tanstack/react-query'
import { documentsQuery, type Document } from '../api/documents'
import { GENERAL, GENERAL_ID, projectsQuery, type Project } from '../api/projects'

export type ProjectWithDocuments = Project & { documents: Document[] }

/** Every project, and the general documents as the last one. */
export function useProjects(): ProjectWithDocuments[] {
  const [projects, documents] = useSuspenseQueries({ queries: [projectsQuery, documentsQuery] })
  return [...projects.data, GENERAL].map((project) => ({
    ...project,
    documents: documents.data.filter(({ projectId }) => (projectId ?? GENERAL_ID) === project.uuid),
  }))
}

export function useProject(id: string): ProjectWithDocuments {
  const project = useProjects().find((candidate) => candidate.uuid === id)
  if (!project) throw new Error(`There is no project ${id}`)
  return project
}
