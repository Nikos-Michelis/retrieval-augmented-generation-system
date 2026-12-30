import { SketchDeveloper } from '../SketchDeveloper'
import { GuideSketch } from './GuideSketch'

/** The developer asks the one who knows, but only a spider still works there. */
export function EmptyDeskSketch() {
  return (
    <GuideSketch>
      <SketchDeveloper />
      <path strokeWidth="3" d="M118 169q14 4 22-8M95 169q-9 14 1 22" />
      <path
        className="fill-card"
        d="M136 94q27-2 54 0 7 0 7 7v13q0 7-7 7-22 1-42 1l-14 11 1-12q-6-1-6-7v-13q0-7 7-7z"
      />
      <text x="163" y="113" textAnchor="middle" stroke="none" className="fill-current text-base font-bold italic">
        Hello?
      </text>

      {/* The desk, and the screen with the note. */}
      <path className="fill-card" d="M172 190q70-2 140 0v8q-70 1-140 0z" />
      <path strokeWidth="4" d="M182 199q-1 16 0 31M302 199q1 16 0 31" />
      <path className="fill-muted" d="M233 178h18l3 12h-24z" />
      <path className="fill-card" d="M202 130q40-2 80 0 1 24 0 48-40 1-80 0-1-24 0-48z" />
      <g transform="rotate(-5 242 154)">
        <path
          className="fill-amber-200 stroke-amber-700 dark:fill-amber-300 dark:stroke-amber-950"
          d="M215 138q27-1 54 0v31q-27 1-54 0z"
        />
        <text x="242" y="159" textAnchor="middle" stroke="none" className="fill-amber-950 text-base font-bold italic">
          I left!
        </text>
      </g>
      {/* The spider hangs from its web in the corner. */}
      <path
        strokeWidth="1.5"
        className="opacity-50"
        d="M346 88h-46M346 88l-34 26M346 88v44M322 88q0 12 24 24M308 88q2 26 38 36"
      />
      <g className="motion-safe:animate-bob">
        <path strokeWidth="1.5" d="M322 106v38" />
        <circle cx="322" cy="151" r="7" className="fill-current" />
        <path strokeWidth="1.5" d="M316 148l-8-5M315 152l-9 1M317 156l-7 6M328 148l8-5M329 152l9 1M327 156l7 6" />
      </g>
    </GuideSketch>
  )
}
