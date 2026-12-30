import { useSuspenseQuery } from '@tanstack/react-query'
import { previewQuery } from '../api/preview'

export function usePreview(documentId: string): string | null {
  return useSuspenseQuery(previewQuery(documentId)).data
}
