import { useState } from 'react'
import type { Citation } from '../api/answer'

/** What the PDF panel shows. The cited text stands in when there is no PDF. */
export type ViewerTarget = { documentId: string; fileName: string; page: number; content?: string }

export function useViewer(initial: ViewerTarget | null) {
  const [target, setTarget] = useState(initial)
  // Small screens have room for one of the two.
  const [isInFront, setIsInFront] = useState(false)

  function open(citation: Citation): void {
    setTarget({ ...citation }) // a new object, so that the same source scrolls to its page again
    setIsInFront(true)
  }

  return { target, open, close: () => setTarget(null), isInFront }
}
