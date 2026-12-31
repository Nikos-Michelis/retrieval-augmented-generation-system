import { useState } from 'react'
import type { Document } from '@/common/api/documents'

/** The checked rows. Only those in the current tab count, so an action never touches a row the user cannot find. */
export function useSelection(inTab: Document[], onPage: Document[]) {
  const [ids, setIds] = useState<ReadonlySet<string>>(new Set())
  const selected = inTab.filter(({ id }) => ids.has(id))
  const checkedOnPage = onPage.filter(({ id }) => ids.has(id)).length

  function toggle(documents: Document[], isChecked: boolean): void {
    setIds((current) => {
      const next = new Set(current)
      for (const { id } of documents) {
        if (isChecked) next.add(id)
        else next.delete(id)
      }
      return next
    })
  }

  return {
    selected,
    total: inTab.length,
    isSelected: ({ id }: Document) => ids.has(id),
    toggle: (document: Document, isChecked: boolean) => toggle([document], isChecked),
    pageState: checkedOnPage === 0 ? false : checkedOnPage === onPage.length ? true : ('indeterminate' as const),
    togglePage: (isChecked: boolean) => toggle(onPage, isChecked),
    clear: () => setIds(new Set()),
  }
}
