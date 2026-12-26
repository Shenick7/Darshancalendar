import { GROUND_PATH, SEASIDE_PATH, SKETCH_PATHS, sketchFor } from '../data/sketches'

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
        <path key={index} className={`sk-${layer.kind}`} d={layer.d} />
      ))}
      <path className="sk-line" d={GROUND_PATH} />
      {choice.seaside ? <path className="sk-sea" d={SEASIDE_PATH} /> : null}
    </svg>
  )
}
