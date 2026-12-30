import { useState } from 'react'
import { hasProjects } from '@/common/api/projects'

const ALL_COLUMNS = [
  { key: 'project', label: 'Project' },
  { key: 'status', label: 'Status' },
  { key: 'size', label: 'Size' },
  { key: 'uploaded', label: 'Uploaded' },
] as const

export type ColumnKey = (typeof ALL_COLUMNS)[number]['key']

export const COLUMNS = ALL_COLUMNS.filter(({ key }) => key !== 'project' || hasProjects)

const STORAGE_KEY = 'doc-web-ui.hidden-columns.v1'

function loadHidden(): ColumnKey[] {
  const stored = localStorage.getItem(STORAGE_KEY)?.split(',') ?? []
  return COLUMNS.map(({ key }) => key).filter((key) => stored.includes(key))
}

/** The columns the user hides stay hidden on the next visit. The file name and the menu are always there. */
export function useColumns() {
  const [hidden, setHidden] = useState(loadHidden)

  const isVisible = (key: ColumnKey) => COLUMNS.some((column) => column.key === key) && !hidden.includes(key)

  function setVisible(key: ColumnKey, shouldShow: boolean): void {
    const next = shouldShow ? hidden.filter((other) => other !== key) : [...hidden, key]
    setHidden(next)
    localStorage.setItem(STORAGE_KEY, next.join(','))
  }

  return { isVisible, setVisible }
}
