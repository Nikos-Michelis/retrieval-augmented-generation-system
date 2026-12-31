import { useSuspenseQuery } from '@tanstack/react-query'
import { documentQuery, type Document } from '../api/documents'

export function useDocument(id: string): Document {
  return useSuspenseQuery(documentQuery(id)).data
}
