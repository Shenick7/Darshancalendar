import { GROUND_PATH, SEASIDE_PATH, SKETCH_PATHS, sketchFor } from '../data/sketches'

/** Plain colours as a fallback; the stylesheet overrides them (and handles dark mode). */
const PAINT = {
  fill: { fill: '#fbf3e6', stroke: '#b0893e' },
  line: { fill: 'none', stroke: '#b0893e' },
  accent: { fill: '#b45309', stroke: '#b45309' },
} as const

/**
 * A small original line drawing in the architectural style of the temple's region.
 * Decorative only: it is not a picture of the temple itself, so screen readers skip it.
 */
export function TempleSketch({ templeId, className = '' }: { templeId: string; className?: string }) {
  const choice = sketchFor(templeId)
  return (
    <svg
      className={`sketch sketch-${choice.style} ${className}`.trim()}
      viewBox="0 0 120 64"
      aria-hidden="true"
      focusable="false"
      data-sketch={choice.style}
    >
      {SKETCH_PATHS[choice.style].map((layer, index) => (
        <path key={index} className={`sk-${layer.kind}`} d={layer.d} {...PAINT[layer.kind]} />
      ))}
      <path className="sk-line" d={GROUND_PATH} {...PAINT.line} />
      {choice.seaside ? <path className="sk-sea" d={SEASIDE_PATH} fill="none" stroke="#3b82a0" /> : null}
    </svg>
  )
}
