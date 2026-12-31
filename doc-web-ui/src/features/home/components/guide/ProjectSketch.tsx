import { SketchDeveloper } from '../SketchDeveloper'
import { SketchSheet } from '../SketchSheet'
import { GuideSketch } from './GuideSketch'

const DRAWERS = [
  { y: 122, label: 'Shop' },
  { y: 158, label: 'App' },
  { y: 194, label: 'General' },
]

/** The developer throws papers into a cabinet, one drawer for each project. */
export function ProjectSketch() {
  return (
    <GuideSketch>
      <SketchDeveloper isHappy />
      <path strokeWidth="3" d="M118 169q16-4 22-24M95 169q-9 14 1 22" />
      <g className="motion-safe:animate-bob">
        <SketchSheet x={176} y={126} turn={-24} />
      </g>
      <path strokeWidth="1.5" className="opacity-50" d="M148 154q4 8 12 12M146 166q3 6 9 9" />

      {/* The papers that do not fit in the top drawer. */}
      <SketchSheet x={256} y={118} turn={-14} />
      <SketchSheet x={300} y={120} turn={12} />
      <SketchSheet x={278} y={114} turn={3} />
      {DRAWERS.map(({ y, label }) => (
        <g key={label}>
          <path className="fill-card" d={`M228 ${y}q50 2 102 0-1 18 0 36-51 1-102 0 1-18 0-36z`} />
          <text
            x="279"
            y={y + 18}
            textAnchor="middle"
            stroke="none"
            className="fill-current text-[13px] font-bold italic"
          >
            {label}
          </text>
          <path strokeWidth="3" d={`M271 ${y + 27}h16`} />
        </g>
      ))}
    </GuideSketch>
  )
}
