import { SketchDeveloper } from '../SketchDeveloper'
import { GuideSketch } from './GuideSketch'

/** The developer reads one page through a magnifying glass that is much too big. */
export function CheckSketch() {
  return (
    <GuideSketch>
      <SketchDeveloper isHappy />
      <path className="fill-card" d="M212 96q44 2 84-1l24 24q-2 56 0 111-54 2-108 0 2-68 0-134z" />
      <path strokeWidth="1.5" d="M296 95q2 12 0 24 12-1 24 0" />
      <path
        strokeWidth="1.5"
        className="opacity-50"
        d="M226 116q28-1 56 0M226 130q36 1 78 0M274 146q14 1 32 0M274 194q14-1 32 0M226 210q38 1 80 0"
      />
      <path stroke="none" className="fill-amber-300/60" d="M262 160q22-2 46 0v18q-24 1-46 0z" />
      <path strokeWidth="1.5" className="opacity-50" d="M274 169q14 1 30 0" />

      <path strokeWidth="7" d="M150 192l44-13" />
      <circle cx="226" cy="168" r="33" strokeWidth="4" className="fill-amber-200 dark:fill-amber-900" />
      <text x="226" y="175" textAnchor="middle" stroke="none" className="fill-current text-xl font-bold italic">
        p. 12
      </text>
      <path strokeWidth="1.5" className="opacity-50" d="M202 156q6-13 18-15" />
      <path strokeWidth="3" d="M118 169q12 22 38 21M97 170q10 32 56 23" />
    </GuideSketch>
  )
}
