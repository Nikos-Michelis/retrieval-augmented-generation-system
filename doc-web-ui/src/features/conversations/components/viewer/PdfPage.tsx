import type { PDFDocumentProxy } from 'pdfjs-dist'
import { usePdfPage } from '../../hooks/usePdfPage'

type Props = { document: PDFDocumentProxy; pageNumber: number; ratio: number }

export function PdfPage({ document, pageNumber, ratio }: Props) {
  const { canvasRef, text } = usePdfPage(document, pageNumber)

  return (
    <section aria-label={`Page ${pageNumber}`} className="relative shrink-0 scroll-mt-3">
      {/* White in the dark theme too, like the paper. */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="w-full rounded border bg-white"
        style={{ aspectRatio: ratio }}
      />
      {/* A screen reader cannot read a canvas. */}
      <p className="sr-only">{text}</p>
    </section>
  )
}
