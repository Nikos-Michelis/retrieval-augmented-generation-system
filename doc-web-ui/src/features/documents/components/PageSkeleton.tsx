import { Skeleton } from '@/common/components/ui/skeleton'

export function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading documents" className="flex flex-col gap-4 lg:gap-6">
      <div className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        <Skeleton className="h-36 rounded-xl" />
        <Skeleton className="h-36 rounded-xl" />
        <Skeleton className="h-36 rounded-xl" />
        <Skeleton className="h-36 rounded-xl" />
      </div>
      <Skeleton className="h-96 rounded-xl" />
      <Skeleton className="h-72 rounded-lg" />
    </div>
  )
}
