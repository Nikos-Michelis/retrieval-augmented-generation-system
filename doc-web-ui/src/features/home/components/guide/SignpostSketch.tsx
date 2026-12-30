import { SketchDeveloper } from '../SketchDeveloper'
import { GuideSketch } from './GuideSketch'

/** The developer in front of a signpost that points everywhere. */
export function SignpostSketch() {
  return (
    <GuideSketch>
      <SketchDeveloper isWatching />
      <path strokeWidth="3" d="M118 170q8 10 2 22M95 169q-9 14 1 22" />
      <g stroke="none" className="fill-current text-xl font-bold italic">
        <text x="132" y="118">
          ?
        </text>
        <text x="80" y="112">
          ?
        </text>
      </g>

      <path className="fill-muted" d="M241 94q5-3 10 0 1 68 0 137h-10q-1-70 0-137z" />
      <path className="fill-card" d="M224 101q38-2 76 0l14 13-14 13q-38 1-76 0z" />
      <path className="fill-card" d="M270 133q-38-2-78 0l-14 13 14 13q40 1 78 0z" />
      <path className="fill-card" d="M226 165q42-2 84 0l14 13-14 13q-42 1-84 0z" />
      <g textAnchor="middle" stroke="none" className="fill-current text-base font-bold italic">
        <text x="264" y="120">
          Wiki?
        </text>
        <text x="229" y="152">
          Emails?
        </text>
        <text x="270" y="184">
          Chat?
        </text>
      </g>
      {/* The fourth sign has given up. */}
      <g transform="translate(284 219) rotate(9)">
        <path className="fill-card" d="M-34-12q32-2 62 0l13 12-13 12q-30 1-62 0z" />
        <text x="0" y="6" textAnchor="middle" stroke="none" className="fill-current text-base font-bold italic">
          Drive?
        </text>
      </g>
    </GuideSketch>
  )
}
