import { SketchDeveloper } from '../SketchDeveloper'
import { SketchSheet } from '../SketchSheet'
import { GuideSketch } from './GuideSketch'

// How far each paper of the pile sticks out, from the bottom to the top.
const PILE = [0, 3, -2, 4, 1, -3, 5, 0, 6, 2]

/** The developer brings far too many papers to a hungry box. */
export function UploadSketch() {
  return (
    <GuideSketch>
      <SketchDeveloper />
      {PILE.map((shift, index) => (
        <path key={index} className="fill-card" d={`M${134 + shift} ${184 - index * 8}q22-2 44 0v7q-22-1-44 0z`} />
      ))}
      <path strokeWidth="3" d="M118 169q8 24 26 24M97 170q8 28 42 25" />

      {/* The box: its open mouth, the paper that falls in, and then its front. */}
      <path className="fill-foreground" d="M238 170q42-12 84 0-42 12-84 0z" />
      <g className="motion-safe:animate-bob">
        <SketchSheet x={280} y={146} turn={8} note="PDF" />
      </g>
      <path className="fill-card" d="M238 170q42 14 84 0-1 32 1 61-43 2-86 0 2-30 1-61z" />
      <circle cx="265" cy="198" r="7" className="fill-card" />
      <circle cx="295" cy="198" r="7" className="fill-card" />
      <path strokeWidth="5" d="M266 195v.1M296 195v.1" />
      <path d="M268 215q12 8 24 0" />
    </GuideSketch>
  )
}
