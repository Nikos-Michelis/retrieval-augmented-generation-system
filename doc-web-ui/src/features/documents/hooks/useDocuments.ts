import { useSuspenseQuery } from '@tanstack/react-query'
import { useFilters, useUrlValue } from '@/common/hooks/useFilters'
import { documentsQuery } from '@/common/api/documents'
import { GENERAL_ID, hasProjects } from '@/common/api/projects'
import { PAGE_PARAM, usePagination } from './usePagination'
import { useSelection } from './useSelection'
import { countByStatus } from '../utils/countByStatus'

export const ALL_PROJECTS = 'all'
export const STATUS_FILTERS = ['ALL', 'PENDING', 'PROCESSING', 'READY', 'FAILED'] as const

export function useDocuments() {
  const { data } = useSuspenseQuery(documentsQuery)
  const [projectId, setProjectId] = useUrlValue('project', ALL_PROJECTS, PAGE_PARAM)
  const [status, setStatus] = useFilters('status', STATUS_FILTERS, PAGE_PARAM)
  const inProject =
    hasProjects && projectId !== ALL_PROJECTS
      ? data.filter((document) => (document.projectId ?? GENERAL_ID) === projectId)
      : data
  const inTab = status === 'ALL' ? inProject : inProject.filter((document) => document.status === status)
  const { pageItems, ...pagination } = usePagination(inTab)
  const selection = useSelection(inTab, pageItems)

  return {
    documents: pageItems,
    counts: { ALL: inProject.length, ...countByStatus(inProject) },
    pagination,
    selection,
    isEmpty: data.length === 0,
    projectId,
    setProjectId,
    status,
    setStatus: (next: string) => {
      const option = STATUS_FILTERS.find((filter) => filter === next)
      if (option) setStatus(option)
    },
  }
}
