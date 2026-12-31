/** The page that has the answer. */
export function SketchAnswer({ x, y, turn }: { x: number; y: number; turn: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <path
        className="fill-amber-200 stroke-amber-700 dark:fill-amber-300 dark:stroke-amber-950"
        d="M-18-23q15 1 27-1l10 10q-1 18 0 37-18 1-37 0 1-23 0-46z"
      />
      <path className="stroke-amber-700 dark:stroke-amber-950" strokeWidth="6" d="M0-11v13M0 13v.1" />
    </g>
  )
}
