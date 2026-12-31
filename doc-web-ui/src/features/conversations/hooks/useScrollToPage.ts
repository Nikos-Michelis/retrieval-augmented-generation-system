import { useEffect, useRef } from 'react'
import type { ViewerTarget } from './useViewer'

/** Scrolls to the page of the target, also when the same source is opened again. */
export function useScrollToPage(target: ViewerTarget) {
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const pages = listRef.current?.querySelectorAll('section')
    const page = pages?.[Math.min(target.page, pages.length) - 1]
    page?.scrollIntoView()
  }, [target])

  return listRef
}
