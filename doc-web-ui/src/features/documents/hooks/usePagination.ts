import { useSearchParams } from 'react-router'
import { useFilters } from '@/common/hooks/useFilters'

export const PAGE_SIZES = ['10', '20', '50'] as const
export const PAGE_PARAM = 'page'

/** The page is in the URL, so that going back from a document returns to the same rows. */
export function usePagination<T>(items: T[]) {
  const [params, setParams] = useSearchParams()
  const [pageSize, setPageSize] = useFilters('rows', PAGE_SIZES, PAGE_PARAM)
  const size = Number(pageSize)
  const pageCount = Math.max(1, Math.ceil(items.length / size))
  // Also when the last row of the last page is deleted, or the URL has a page that does not exist.
  const page = Math.min(Math.max(1, Math.trunc(Number(params.get(PAGE_PARAM))) || 1), pageCount)

  function setPage(next: number): void {
    setParams(
      (current) => {
        const updated = new URLSearchParams(current)
        if (next === 1) updated.delete(PAGE_PARAM)
        else updated.set(PAGE_PARAM, String(next))
        return updated
      },
      { replace: true, preventScrollReset: true },
    )
  }

  return { pageItems: items.slice((page - 1) * size, page * size), page, pageCount, setPage, pageSize, setPageSize }
}
