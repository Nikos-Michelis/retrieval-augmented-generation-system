import { queryOptions } from '@tanstack/react-query'
import { isDemo } from '@/common/api/client'

/** The address of the PDF. The API cannot give one yet, so only the demo data has a preview. */
// DEV is repeated beside the import, because the build drops an import only when it sees the constant there.
export const previewQuery = (documentId: string) =>
  queryOptions({
    queryKey: ['documents', documentId, 'preview'],
    queryFn: async (): Promise<string | null> =>
      import.meta.env.DEV && isDemo ? (await import('@/common/api/demo/data')).previewUrl(documentId) : null,
  })
