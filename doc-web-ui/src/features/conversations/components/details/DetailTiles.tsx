import type { ReactNode } from 'react'

/** The details in a row. On a small screen they are tiles, two beside each other. */
export function DetailTiles({ children }: { children: ReactNode }) {
  return (
    <dl className="flex flex-wrap gap-x-8 gap-y-3 text-sm max-lg:grid max-lg:w-full max-lg:grid-cols-[repeat(auto-fit,minmax(max(8rem,calc(50%-0.5rem)),1fr))] max-lg:gap-2">
      {children}
    </dl>
  )
}
