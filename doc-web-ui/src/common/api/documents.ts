import { queryOptions } from '@tanstack/react-query'
import { apiClient, isDemo } from './client'
import type { ProjectTarget } from './projects'

export type DocumentStatus = 'PENDING' | 'PROCESSING' | 'READY' | 'FAILED'

export type Document = {
  id: string
  fileName: string
  sizeBytes: number
  status: DocumentStatus
  createdAt: string
  /** Null for a general document. Missing with the real API, which has no projects. */
  projectId?: string | null
}

const REFRESH_MS = 5000

const isInProgress = (status: DocumentStatus): boolean => status === 'PENDING' || status === 'PROCESSING'

export const documentsQuery = queryOptions({
  queryKey: ['documents'],
  queryFn: async (): Promise<Document[]> => (await apiClient.get<Document[]>('/documents')).data,
  // Keep asking until every document has reached its final status.
  refetchInterval: ({ state }) => (state.data?.some(({ status }) => isInProgress(status)) ? REFRESH_MS : false),
})

export async function uploadDocument(file: File, target?: ProjectTarget): Promise<void> {
  const form = new FormData()
  form.append('file', file)
  if (target && 'newProject' in target) {
    const { name, classification, departmentId } = target.newProject
    form.append('newProject', name)
    form.append('classification', classification)
    if (departmentId) form.append('departmentId', departmentId)
  } else if (target?.projectId) form.append('projectId', target.projectId)
  await apiClient.post('/documents', form)
}

// The API has no endpoint for these yet, so only the demo data answers them. Their paths are a proposal.
export const canChangeDocuments = isDemo

/** Reads, splits and embeds the PDF again: the retry of a failed document, and the re-embed of a ready one. */
export async function reprocessDocument(id: string): Promise<void> {
  await apiClient.post(`/documents/${id}/reprocess`)
}

export async function deleteDocument(id: string): Promise<void> {
  await apiClient.delete(`/documents/${id}`)
}

export const documentQuery = (id: string) =>
  queryOptions({
    queryKey: ['documents', id],
    queryFn: async (): Promise<Document> => (await apiClient.get<Document>(`/documents/${id}`)).data,
    retry: false,
    refetchInterval: ({ state }) => (state.data && isInProgress(state.data.status) ? REFRESH_MS : false),
  })
