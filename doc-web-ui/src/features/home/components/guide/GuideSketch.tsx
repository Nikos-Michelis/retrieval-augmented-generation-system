import type { ReactNode } from 'react'

/** The paper and the ground for one drawing. The text beside it says the same, so screen readers skip it. */
export function GuideSketch({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="54 84 296 156"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-full"
    >
      <path d="M58 232q140-3 286 0" />
      {children}
    </svg>
  )
}
