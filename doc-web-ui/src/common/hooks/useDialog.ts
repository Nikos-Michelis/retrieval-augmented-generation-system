import { useState } from 'react'

/** For a dialog or panel that also closes when its work is done. */
export function useDialog(onDone?: () => void) {
  const [isOpen, setIsOpen] = useState(false)

  function finish(): void {
    setIsOpen(false)
    onDone?.()
  }

  return { isOpen, setIsOpen, finish }
}
