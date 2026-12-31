import { queryOptions } from '@tanstack/react-query'
import { apiClient, isDemo } from './client'

// The fields and values of the tables "departments" and "workspaces" in the ERD. Their numeric ids never leave the database.

export type Department = {
  uuid: string
  name: string
  description: string
  createdAt: string
  updatedAt: string
}

export type Classification = 'INTERNAL' | 'CONFIDENTIAL'

export type Project = {
  uuid: string
  name: string
  description: string
  ownerId: string
  department: Pick<Department, 'uuid' | 'name'> | null
  classification: Classification
  /** An archived project can be read, but takes no uploads. */
  status: 'ACTIVE' | 'ARCHIVED'
  startAt: string
  endAt: string | null
  createdAt: string
  updatedAt: string
  /** Not in the ERD: examples for the demo data. */
  questions: string[]
}

export type NewProject = Pick<Project, 'name' | 'classification'> & {
  description?: string
  departmentId: string | null
}

/** The limit of the column "name" in the ERD. */
export const MAX_PROJECT_NAME = 45

/** Where a document belongs. No project means that it is a general document, which counts for every project. */
export type ProjectTarget = { projectId: string | null } | { newProject: NewProject }

/** The API has no projects, so only the demo data has them. Without them, the pages leave everything about projects out. */
export const hasProjects = isDemo

/** Stands in the place of a project id for the general documents. */
export const GENERAL_ID = 'c3f0c2de-0000-4000-8000-000000000000'

export const GENERAL: Project = {
  uuid: GENERAL_ID,
  name: 'General',
  description: 'Guides and rules that count for every project.',
  ownerId: 'e5f0c2de-0001-4000-8000-000000000001',
  department: null,
  classification: 'INTERNAL',
  status: 'ACTIVE',
  startAt: '2024-01-08T08:00:00Z',
  endAt: null,
  createdAt: '2024-01-08T08:00:00Z',
  updatedAt: '2024-01-08T08:00:00Z',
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
export async function createProject(project: NewProject): Promise<Project> {
  return (await apiClient.post<Project>('/projects', project)).data
}

/** Also a proposal. */
export const departmentsQuery = queryOptions({
  queryKey: ['departments'],
  queryFn: async (): Promise<Department[]> => (await apiClient.get<Department[]>('/departments')).data,
})

/** Also a proposal. */
export async function assignProject(documentId: string, target: ProjectTarget): Promise<void> {
  await apiClient.patch(`/documents/${documentId}`, target)
}
