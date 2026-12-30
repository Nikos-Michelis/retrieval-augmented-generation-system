import { cn } from '@/common/utils/cn'

/** The DocQuest mark: a quest scroll. public/favicon.svg is a simpler one for the browser tab. For a company logo, replace both. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn('stroke-stone-900', className)}
    >
      <g transform="rotate(10 12 12)">
        <path
          className="fill-amber-300 dark:stroke-amber-300"
          d="M5.4 5.2C5.4 3.2 6.6 2.2 8.4 2.2h11.2c1.8 0 2.9 1.2 2.9 2.9v2.5h-4.3c-.3 3.6-.1 7.2-.2 11 0 2-1.3 3.2-3.2 3.2H4.4c-1.8 0-2.9-1.2-2.9-2.9v-2.2h3.7C5.5 12.7 5.3 9 5.4 5.2z"
        />
        <path d="M18.2 7.6V5c0-1.6.6-2.5 1.7-2.7M5.2 16.7h6.3v2c0 1.7 1 2.9 2.6 3" />
        <path strokeWidth="3.2" d="M11.7 6.3v4.4M11.7 13.9v.1" />
      </g>
    </svg>
  )
}
