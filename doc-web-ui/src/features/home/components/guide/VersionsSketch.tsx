import { SketchDeveloper } from '../SketchDeveloper'
import { GuideSketch } from './GuideSketch'

const VERSIONS = [
  { x: 182, y: 184, turn: -5, label: 'final' },
  { x: 244, y: 176, turn: 3, label: 'final 2' },
  { x: 308, y: 184, turn: 7, label: 'FINAL!' },
]

/** Three versions of one guide, and each one says that it is the right one. */
export function VersionsSketch() {
  return (
    <GuideSketch>
      <SketchDeveloper />
      <path strokeWidth="3" d="M118 169q12 2 11-20M94 169q-14-2-12-20" />
      {VERSIONS.map(({ x, y, turn, label }) => (
        <g key={label} transform={`translate(${x} ${y}) rotate(${turn})`}>
          <path strokeWidth="3" d="M-18-34q-8-12-5-24M18-34q8-12 5-24" />
          <path className="fill-card" d="M-27-40q21 1 41-1l13 13q-1 34 0 68-27 2-54 0 1-40 0-80z" />
          <path strokeWidth="5" d="M-8-15v.1M8-15v.1" />
          <path className="fill-foreground" d="M-7-5q7-3 14 0-1 9-7 9t-7-9z" />
          <text y="27" textAnchor="middle" stroke="none" className="fill-current text-[13px] font-bold italic">
            {label}
          </text>
          <path strokeWidth="1.5" className="opacity-50" d="M-15 11q15 1 30 0" />
        </g>
      ))}
      <text x="244" y="106" textAnchor="middle" stroke="none" className="fill-current text-base font-bold italic">
        Me! Me! Me!
      </text>
    </GuideSketch>
  )
}
