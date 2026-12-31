/** Two sheets in the light of the quest, in the style of the sketch on the home page. */
export function DocumentSketch() {
  return (
    <svg
      viewBox="0 0 160 96"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-24"
    >
      <circle
        cx="80"
        cy="48"
        r="42"
        stroke="none"
        className="origin-center fill-amber-300/40 motion-safe:animate-glow dark:fill-amber-300/20"
      />
      <g transform="translate(90 50) rotate(11)">
        <path className="fill-card" d="M-22-30q22 1 44 0 1 30 0 60-22 1-44 0-1-30 0-60z" />
      </g>
      <g className="motion-safe:animate-bob">
        <g transform="translate(74 48) rotate(-6)">
          <path className="fill-card" d="M-23-31q18 1 33-1l13 13q-1 25 0 50-23 1-46 0 1-31 0-62z" />
          <path strokeWidth="1.5" className="fill-amber-300" d="M10-32q1 7 0 13 7-1 13 0z" />
          <path
            strokeWidth="1.5"
            className="opacity-50"
            d="M-15-12q9-1 17 0M-15-2q15 1 30 0M-15 8q14-1 29 0M-15 18q9 1 17 0"
          />
        </g>
      </g>
      <path
        strokeWidth="2.5"
        className="stroke-amber-500 dark:stroke-amber-300"
        d="M28 24l-8-5M24 46h-10M132 24l8-5M136 46h10"
      />
    </svg>
  )
}
