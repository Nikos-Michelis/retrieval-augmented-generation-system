import type { FallbackProps } from 'react-error-boundary'

export function ErrorFallback({ resetErrorBoundary }: FallbackProps) {
  return (
    <div role="alert" className="flex flex-col items-center gap-4 p-8">
      <p>Something went wrong.</p>
      <button type="button" className="rounded border px-4 py-2" onClick={resetErrorBoundary}>
        Try again
      </button>
    </div>
  )
}
