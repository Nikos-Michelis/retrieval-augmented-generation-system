import { useSyncExternalStore } from 'react'

/** More than the address bar of a browser, less than any keyboard. */
const MIN_KEYBOARD_HEIGHT = 150

const viewport = window.visualViewport
let width = 0
let tallest = 0
let isOpen = false

/** A browser does not tell when the keyboard of a phone opens, but the visible part of the page gets much lower. */
function measure(): void {
  if (!viewport) return
  const height = viewport.height * viewport.scale // without the effect of zoom
  if (width !== window.innerWidth) {
    width = window.innerWidth
    tallest = 0
  }
  tallest = Math.max(tallest, height)
  const isTyping = document.activeElement?.matches('input, textarea') ?? false
  isOpen = isTyping && tallest - height > MIN_KEYBOARD_HEIGHT
}

measure()

// Not on a change of focus: a tap on Send takes the focus first, and the button would move away from under the finger.
function subscribe(onChange: () => void): () => void {
  function update(): void {
    measure()
    onChange()
  }
  viewport?.addEventListener('resize', update)
  return () => viewport?.removeEventListener('resize', update)
}

export function useKeyboardOpen(): boolean {
  return useSyncExternalStore(subscribe, () => isOpen)
}
