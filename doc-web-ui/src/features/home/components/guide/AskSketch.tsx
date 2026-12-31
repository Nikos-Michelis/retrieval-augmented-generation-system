import { SketchAnswer } from '../SketchAnswer'
import { SketchDeveloper } from '../SketchDeveloper'
import { SketchSheet } from '../SketchSheet'
import { GuideSketch } from './GuideSketch'

/** The developer asks a pile of papers, and one of them puts its hand up. */
export function AskSketch() {
  return (
    <GuideSketch>
      <SketchDeveloper isHappy />
      <path strokeWidth="3" d="M118 169q14 4 22-8M95 169q-9 14 1 22" />
      <path
        className="fill-card"
        d="M136 92q58-3 116 0 7 0 7 7v14q0 7-7 7-48 2-94 1l-22 13 6-14q-13 0-13-7V99q0-7 7-7z"
      />
      <text x="194" y="111" textAnchor="middle" stroke="none" className="fill-current text-[13px] font-bold italic">
        How do we deploy?
      </text>

      <circle
        cx="300"
        cy="136"
        r="32"
        stroke="none"
        className="origin-center [transform-box:fill-box] fill-amber-400/25 motion-safe:animate-glow"
      />
      <g className="motion-safe:animate-bob">
        <SketchAnswer x={300} y={138} turn={6} />
        <path strokeWidth="3" d="M320 134q10-6 9-20M326 114l3-6M329 114l6-4" />
      </g>
      <SketchSheet x={262} y={182} turn={-14} />
      <SketchSheet x={322} y={184} turn={16} />
      <SketchSheet x={292} y={180} turn={3} />
      <SketchSheet x={240} y={201} turn={-24} />
      <SketchSheet x={276} y={205} turn={7} />
      <SketchSheet x={312} y={205} turn={-8} />
    </GuideSketch>
  )
}
