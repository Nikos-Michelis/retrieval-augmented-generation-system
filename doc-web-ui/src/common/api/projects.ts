import { queryOptions } from '@tanstack/react-query'
import { apiClient, isDemo } from './client'

export type Project = { id: string; name: string; description: string; questions: string[] }

/** Where a document belongs. No project means that it is a general document, which counts for every project. */
export type ProjectTarget = { projectId: string | null } | { newProject: string }

/** The API has no projects, so only the demo data has them. Without them, the pages leave everything about projects out. */
export const hasProjects = isDemo

/** Stands in the place of a project id for the general documents. */
export const GENERAL_ID = 'general'

export const GENERAL: Project = {
  id: GENERAL_ID,
  name: 'General',
  description: 'Guides and rules that count for every project.',
  questions: [
    'How many days can I work from home?',
    'What equipment do I get?',
    'What do I do with a suspicious email?',
  ],
}

export const projectsQuery = queryOptions({
  queryKey: ['projects'],
  queryFn: async (): Promise<Project[]> => (await apiClient.get<Project[]>('/projects')).data,
})

/** Its path is a proposal, like the others that only the demo data answers. */
export async function createProject(name: string, description: string): Promise<Project> {
  return (await apiClient.post<Project>('/projects', { name, description })).data
}

/** Also a proposal. */
export async function assignProject(documentId: string, target: ProjectTarget): Promise<void> {
  await apiClient.patch(`/documents/${documentId}`, target)
}
