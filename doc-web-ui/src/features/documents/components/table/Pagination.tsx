import { ChevronLeftIcon, ChevronRightIcon, ChevronsLeftIcon, ChevronsRightIcon } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/common/components/ui/select'
import { PAGE_SIZES, type usePagination } from '../../hooks/usePagination'
import { PageButton } from './PageButton'

type Props = Omit<ReturnType<typeof usePagination>, 'pageItems'> & { selectedCount: number; total: number }

export function Pagination({ page, pageCount, setPage, pageSize, setPageSize, selectedCount, total }: Props) {
  return (
    <nav aria-label="Table pages" className="flex flex-wrap items-center gap-x-8 gap-y-4 text-sm">
      <p className="mr-auto text-muted-foreground tabular-nums">
        {selectedCount} of {total} selected
      </p>
      <div className="flex items-center gap-2">
        <span aria-hidden="true">Rows per page</span>
        <Select
          value={pageSize}
          onValueChange={(next) => {
            const size = PAGE_SIZES.find((option) => option === next)
            if (size) setPageSize(size)
          }}
        >
          <SelectTrigger size="sm" aria-label="Rows per page">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAGE_SIZES.map((size) => (
              <SelectItem key={size} value={size}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span role="status" className="mr-2 tabular-nums">
          Page {page} of {pageCount}
        </span>
        <PageButton label="First page" Icon={ChevronsLeftIcon} disabled={page === 1} onClick={() => setPage(1)} />
        <PageButton
          label="Previous page"
          Icon={ChevronLeftIcon}
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
        />
        <PageButton
          label="Next page"
          Icon={ChevronRightIcon}
          disabled={page === pageCount}
          onClick={() => setPage(page + 1)}
        />
        <PageButton
          label="Last page"
          Icon={ChevronsRightIcon}
          disabled={page === pageCount}
          onClick={() => setPage(pageCount)}
        />
      </div>
    </nav>
  )
}
