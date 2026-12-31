import { useMediaQuery } from '@/common/hooks/useMediaQuery'

/** The browser of a computer has a good PDF viewer. Phones and tablets show only the first page in a frame, or nothing. */
export function useBrowserPdf(): boolean {
  return useMediaQuery('(width >= 64rem) and (pointer: fine)') && navigator.pdfViewerEnabled
}
