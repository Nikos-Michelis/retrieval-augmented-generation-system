import { Button } from '@/common/components/ui/button'
import { usePdf } from '../../hooks/usePdf'
import { useScrollToPage } from '../../hooks/useScrollToPage'
import type { ViewerTarget } from '../../hooks/useViewer'
import { PdfPage } from './PdfPage'

/** All pages below each other, for a browser that cannot show a PDF inside a page. */
export function PdfPages({ url, target }: { url: string; target: ViewerTarget }) {
  const { document, ratios } = usePdf(url)
  const listRef = useScrollToPage(target)

  return (
    <div
      ref={listRef}
      data-pdf-pages
      role="group"
      aria-label={`Pages of ${target.fileName}`}
      className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto bg-muted/40 p-3"
    >
      {ratios.map((ratio, index) => (
        <PdfPage key={index} document={document} pageNumber={index + 1} ratio={ratio} />
      ))}
      {/* For what the pages here cannot do, such as copying the text. */}
      <Button variant="link" asChild>
        <a href={url} target="_blank" rel="noreferrer">
          Open the PDF in a new tab
        </a>
      </Button>
    </div>
  )
}
