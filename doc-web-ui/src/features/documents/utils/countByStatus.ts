import type { Document, DocumentStatus } from '@/common/api/documents'

export function countByStatus(documents: Document[]): Record<DocumentStatus, number> {
  const counts = { PENDING: 0, PROCESSING: 0, READY: 0, FAILED: 0 }
  for (const { status } of documents) counts[status]++
  return counts
}
