import { useSuspenseQuery } from '@tanstack/react-query'
import { documentsQuery } from '@/common/api/documents'
import { countByStatus } from '../utils/countByStatus'

export function useSummary() {
  const { data } = useSuspenseQuery(documentsQuery)
  const totalBytes = data.reduce((total, { sizeBytes }) => total + sizeBytes, 0)
  return { counts: countByStatus(data), total: data.length, totalBytes }
}
