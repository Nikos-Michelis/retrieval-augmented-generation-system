import { useSuspenseQuery } from '@tanstack/react-query'
import { pdfQuery, type Pdf } from '../api/pdf'

export function usePdf(url: string): Pdf {
  return useSuspenseQuery(pdfQuery(url)).data
}
