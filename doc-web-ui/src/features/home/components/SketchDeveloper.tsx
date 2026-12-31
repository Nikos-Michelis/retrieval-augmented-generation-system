type Props = { isHappy?: boolean; isWatching?: boolean }

/** The developer without arms, because each drawing gives them something else to do. The feet stand on y 232. */
export function SketchDeveloper({ isHappy, isWatching }: Props) {
  return (
    <>
      <path strokeWidth="4" d="M99 200q-1 15-4 29M111 200q2 15 3 29" />
      <path strokeWidth="4" d="M95 230h9M114 230h9" />
      <path className="fill-muted" d="M89 162q-15-2-16 12-1 13 2 23 7 3 14 1z" />
      <path className="fill-card" d="M89 160q16-7 31 1 3 20 1 41-17 3-33 0-2-22 1-42z" />
      <g className={isWatching ? '[transform-origin:107px_157px] motion-safe:animate-look-up' : undefined}>
        <circle cx="107" cy="139" r="18" className="fill-card" />
        <path className="fill-current" d="M89 139q-3-22 18-22 12 0 16 9-9 3-17 0-5 9-17 13z" />
        <path strokeWidth="1.5" className="fill-card" d="M110 135a5 5 0 1 0 10 0 5 5 0 1 0-10 0M110 135l-9-2" />
        <circle
          cx="117"
          cy="134"
          r="1.5"
          className={isWatching ? 'fill-current motion-safe:animate-follow' : 'fill-current'}
        />
        <path d={isHappy ? 'M111 146q5 5 10-1' : 'M113 149q3-3 7-1'} />
      </g>
    </>
  )
}
