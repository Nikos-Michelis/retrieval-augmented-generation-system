import { useState } from 'react'

function isClosed(key: string): boolean {
  try {
    return localStorage.getItem(key) === 'closed'
  } catch {
    return false
  }
}

/** Whether a section of the sidebar is open. It starts open, and this browser remembers the choice. */
export function useSidebarSection(name: string) {
  const key = `doc-web-ui.sidebar.${name}.v1`
  const [isOpen, setIsOpen] = useState(() => !isClosed(key))

  function toggle(): void {
    setIsOpen(!isOpen)
    try {
      localStorage.setItem(key, isOpen ? 'closed' : 'open')
    } catch {
      // Storage is not available. The section still opens and closes.
    }
  }

  return { isOpen, toggle }
}
