import { cn } from '@/common/utils/cn'

export type Sheet = { x: number; y: number; turn: number; note?: string }

/** One document of the mountain. */
export function SketchSheet({ x, y, turn, note, className, delay }: Sheet & { className?: string; delay?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <g className={cn('origin-center [transform-box:fill-box]', className)} style={{ animationDelay: delay }}>
        <path className="fill-card" d="M-20-26q17 1 30-1l11 11q-1 21 0 41-20 1-41 0 1-26 0-51z" />
        <path strokeWidth="1.5" d="M10-26q1 5 0 11 6-1 11 0" />
        {note ? (
          <text
            textAnchor="middle"
            y="6"
            stroke="none"
            className="fill-current text-[13px] font-bold italic"
            textLength={note.length > 4 ? 34 : undefined}
            lengthAdjust="spacingAndGlyphs"
          >
            {note}
          </text>
        ) : (
          <path
            strokeWidth="1.5"
            className="opacity-50"
            d="M-13-10q9-1 17 0M-13-2q13 1 26 0M-13 6q12-1 25 0M-13 14q8 1 15 0"
          />
        )}
      </g>
    </g>
  )
}
