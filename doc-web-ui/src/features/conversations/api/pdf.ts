import { queryOptions } from '@tanstack/react-query'
import type { PDFDocumentProxy } from 'pdfjs-dist'

/** The ratio is width / height of each page. The list needs them all, or the pages would move while they are drawn. */
export type Pdf = { document: PDFDocumentProxy; ratios: number[] }

/** Loads the library only when a PDF is opened. The legacy build also runs in the browsers of older phones. */
async function openPdf(url: string): Promise<Pdf> {
  const [{ getDocument, GlobalWorkerOptions }, worker] = await Promise.all([
    import('pdfjs-dist/legacy/build/pdf.mjs'),
    import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
  ])
  GlobalWorkerOptions.workerSrc = worker.default
  const document = await getDocument({ url }).promise
  const pages = await Promise.all(Array.from({ length: document.numPages }, (_, index) => document.getPage(index + 1)))
  const ratios = pages.map((page) => {
    const { width, height } = page.getViewport({ scale: 1 })
    return width / height
  })
  return { document, ratios }
}

export const pdfQuery = (url: string) =>
  queryOptions({
    queryKey: ['pdf', url],
    queryFn: () => openPdf(url),
    staleTime: Infinity,
    retry: 1,
  })
