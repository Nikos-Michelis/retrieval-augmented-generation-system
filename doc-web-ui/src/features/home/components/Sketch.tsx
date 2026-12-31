import { cn } from '@/common/utils/cn'
import { SketchAnswer } from './SketchAnswer'
import { SketchDeveloper } from './SketchDeveloper'
import { SketchSheet, type Sheet } from './SketchSheet'

// The mountain, from the back to the front. x and y are the middle of a sheet.
const SHEETS: Sheet[] = [
  { x: 446, y: 62, turn: 14 },
  { x: 402, y: 80, turn: -16 },
  { x: 474, y: 88, turn: 24 },
  { x: 432, y: 92, turn: -4, note: 'v2' },
  { x: 368, y: 112, turn: -24 },
  { x: 508, y: 116, turn: 18 },
  { x: 404, y: 120, turn: 9 },
  { x: 462, y: 122, turn: -11, note: 'final' },
  { x: 334, y: 146, turn: -14 },
  { x: 544, y: 148, turn: 27 },
  { x: 376, y: 150, turn: 6, note: 'OLD?' },
  { x: 498, y: 152, turn: -8 },
  { x: 434, y: 154, turn: -19 },
  { x: 300, y: 178, turn: -28 },
  { x: 346, y: 182, turn: 12 },
  { x: 534, y: 184, turn: -13 },
  { x: 400, y: 184, turn: -7 },
  { x: 470, y: 184, turn: 8, note: 'final 2' },
  { x: 268, y: 206, turn: -72 },
  { x: 612, y: 207, turn: 78 },
  { x: 318, y: 200, turn: -9 },
  { x: 372, y: 204, turn: 17 },
  { x: 568, y: 203, turn: -21 },
  { x: 428, y: 205, turn: -3 },
  { x: 508, y: 205, turn: 11, note: 'TODO' },
]

// This one lies on top of the others, and the wind takes it.
const FLYING_SHEET: Sheet = { x: 580, y: 180, turn: 16 }

// The sheets on the right side of the mountain, where the wind arrives.
const WINDY_FROM_X = 530

const WIND = ['M654 4q-22 46-52 70t-20 42', 'M657 42q-18 34-40 50t-14 32', 'M618 2q-20 38-52 58t-24 34']

/** A small developer with a lantern in front of a mountain of documents. One page near the top glows. Now and then the wind takes a sheet. */
export function Sketch({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 -8 660 252"
      role="img"
      aria-label="A small developer with a laptop and a lantern looks up at a mountain of documents, where one page glows"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('mx-auto max-w-full', className)}
    >
      {/* The light of the page, behind the mountain. */}
      <circle
        cx="424"
        cy="42"
        r="40"
        stroke="none"
        className="origin-center [transform-box:fill-box] fill-amber-400/25 motion-safe:animate-glow"
      />
      <path className="stroke-amber-500" d="M424 2v-6M388 14l-7-6M461 13l7-6M374 42l-10-1M475 41l10-2" />

      {SHEETS.map((sheet) => (
        <SketchSheet
          key={`${sheet.x}-${sheet.y}`}
          {...sheet}
          className={sheet.x > WINDY_FROM_X ? 'motion-safe:animate-tremble' : undefined}
          // From the right to the left.
          delay={`${(612 - sheet.x) * 4}ms`}
        />
      ))}

      {/* The page that has the answer. */}
      <SketchAnswer x={424} y={42} turn={-6} />

      {/* The wind. */}
      {WIND.map((line, index) => (
        <path
          key={line}
          d={line}
          pathLength="100"
          strokeDasharray="40 200"
          className="opacity-0 motion-safe:animate-wind"
          style={{ animationDelay: `${index * 220}ms` }}
        />
      ))}

      {/* The ground. */}
      <path d="M14 232q160-3 320 0t312-1" />
      <path strokeWidth="1.5" className="opacity-50" d="M40 239q14 1 26 0M196 239q10-1 22 0" />

      {/* The light of the lantern. */}
      <circle
        cx="162"
        cy="158"
        r="34"
        stroke="none"
        className="origin-center [transform-box:fill-box] fill-amber-400/25 motion-safe:animate-flicker"
      />

      {/* The developer, with a laptop and a lantern. */}
      <SketchDeveloper isWatching />
      <path className="fill-muted" d="M83 187l30-5 4 17-30 5z" />
      <path strokeWidth="3" d="M95 168q-3 12 3 22" />
      <path strokeWidth="3" d="M118 168q14 0 25-24" />
      <path d="M143 143q11-7 19-1v4" />
      <g className="[transform-origin:162px_145px] motion-safe:animate-lean">
        <path className="fill-amber-300" d="M154 150h16l2 18h-20z" />
        <path d="M155 149q7-6 14 0M151 169h22M162 155q-4 6 0 10 4-4 0-10" />
      </g>

      {/* What the developer thinks. */}
      <g className="motion-safe:animate-bob">
        <text x="62" y="112" stroke="none" className="fill-current text-3xl font-bold" transform="rotate(-14 62 112)">
          ?
        </text>
      </g>
      <g className="motion-safe:animate-bob motion-safe:[animation-delay:-1.5s]">
        <text x="92" y="98" stroke="none" className="fill-current text-xl font-bold" transform="rotate(8 92 98)">
          ?!
        </text>
      </g>

      {/* In front of everything on its way. */}
      <g className="origin-center [transform-box:fill-box] motion-safe:animate-fly-away">
        <SketchSheet {...FLYING_SHEET} />
      </g>
    </svg>
  )
}
