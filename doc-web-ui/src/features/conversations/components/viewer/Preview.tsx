import { FileTextIcon } from 'lucide-react'
import { useBrowserPdf } from '../../hooks/useBrowserPdf'
import { usePreview } from '../../hooks/usePreview'
import type { ViewerTarget } from '../../hooks/useViewer'
import { PdfPages } from './PdfPages'

export function Preview({ target }: { target: ViewerTarget }) {
  const { documentId, fileName, page, content } = target
  const url = usePreview(documentId)
  const hasBrowserPdf = useBrowserPdf()

  if (url && !hasBrowserPdf) return <PdfPages key={url} url={url} target={target} />
  if (url) {
    const src = `${url}#page=${page}&navpanes=0`
    // The key reloads the viewer: a change of #page alone does not move it.
    return <iframe key={src} src={src} title={`${fileName}, page ${page}`} className="w-full flex-1" />
  }

  return (
    <div className="flex flex-1 flex-col gap-6 overflow-auto bg-muted/40 p-6 text-sm">
      <div className="flex flex-col items-center gap-2 py-8 text-center">
        <FileTextIcon aria-hidden="true" className="size-10 text-muted-foreground" />
        <p className="text-base font-medium">Preview not available yet</p>
        <p className="text-muted-foreground">
          The PDF will open here.{content ? ' For now, this is the cited text.' : ''}
        </p>
      </div>
      {content ? (
        <blockquote className="border-l-2 pl-4 leading-relaxed break-words whitespace-pre-wrap">{content}</blockquote>
      ) : null}
    </div>
  )
}
