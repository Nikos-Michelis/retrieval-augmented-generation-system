import type { PDFDocumentProxy } from 'pdfjs-dist'
import { useEffect, useRef, useState } from 'react'

/** More pixels than this cost memory that a phone does not have. */
const MAX_PIXEL_RATIO = 2

/** Draws a page while it is on the screen or near it, and frees its memory after that. */
export function usePdfPage(document: PDFDocumentProxy, pageNumber: number) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isNear, setIsNear] = useState(false)
  const [text, setText] = useState('')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const observer = new IntersectionObserver(([entry]) => setIsNear(entry?.isIntersecting ?? false), {
      root: canvas.closest('[data-pdf-pages]'),
      rootMargin: '1000px',
    })
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !isNear) return
    let isGone = false
    let cancel = (): void => undefined

    async function draw(target: HTMLCanvasElement): Promise<void> {
      const page = await document.getPage(pageNumber)
      if (isGone) return
      const pixels = target.clientWidth * Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO)
      const viewport = page.getViewport({ scale: pixels / page.getViewport({ scale: 1 }).width })
      target.width = Math.floor(viewport.width)
      target.height = Math.floor(viewport.height)
      const task = page.render({ canvas: target, viewport })
      cancel = () => task.cancel()
      await task.promise
      const { items } = await page.getTextContent()
      if (!isGone) setText(items.map((item) => ('str' in item ? item.str : '')).join(' '))
    }

    // A page that left the screen while it was drawn ends here too, and is drawn again when it returns.
    draw(canvas).catch((error: unknown) => {
      if (!isGone) console.error(error)
    })
    return () => {
      isGone = true
      cancel()
      canvas.width = 0
      canvas.height = 0
    }
  }, [document, pageNumber, isNear])

  return { canvasRef, text }
}
