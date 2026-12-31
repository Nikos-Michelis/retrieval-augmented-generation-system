import { useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'

const THEME_KEY = 'doc-web-ui.theme.v1'

function loadTheme(): Theme {
  try {
    const raw = window.localStorage.getItem(THEME_KEY)
    if (raw === 'light' || raw === 'dark') return raw
  } catch {
    // fall through to system preference
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

// One theme for the whole page, because the header and the account page both show and change it.
let current = loadTheme()
const listeners = new Set<() => void>()

function applyTheme(): void {
  document.documentElement.classList.toggle('dark', current === 'dark')
}

applyTheme()

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function setTheme(theme: Theme): void {
  current = theme
  applyTheme()
  for (const listener of listeners) listener()
  try {
    window.localStorage.setItem(THEME_KEY, theme)
  } catch {
    // storage unavailable; theme still applies for this session
  }
}

export function useTheme(): [Theme, (theme: Theme) => void] {
  return [useSyncExternalStore(subscribe, () => current), setTheme]
}
