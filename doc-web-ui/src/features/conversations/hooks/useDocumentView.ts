import { useState } from 'react'
import { useMediaQuery } from '@/common/hooks/useMediaQuery'
import type { Citation } from '../api/answer'
import { useViewer, type ViewerTarget } from './useViewer'

export type DocumentView = 'chat' | 'document' | 'details'

/** A large screen shows all three together. A small one has room for one. */
export function useDocumentView(initial: ViewerTarget | null) {
  const [view, setView] = useState<DocumentView>('chat')
  const [wasOpened, setWasOpened] = useState(false)
  const isLarge = useMediaQuery('(width >= 64rem)')
  const { target, open, close } = useViewer(initial)

  function show(next: DocumentView): void {
    setView(next)
    if (next === 'document') setWasOpened(true)
  }

  function openSource(citation: Citation): void {
    open(citation)
    show('document')
  }

  // A phone downloads the PDF only when its user wants to see it.
  return { view, setView: show, target: isLarge || wasOpened ? target : null, openSource, close }
}
