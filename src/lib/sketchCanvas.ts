import { GROUND_PATH, SEASIDE_PATH, SKETCH_PATHS, type SketchChoice } from '../data/sketches'

export interface SketchInk {
  fill: string
  line: string
  accent: string
  sea: string
}

export const INK_ON_MAROON: SketchInk = { fill: 'rgba(250, 236, 214, 0.16)', line: '#e8c47a', accent: '#f5a54a', sea: '#9fd0e0' }
export const INK_ON_PAPER: SketchInk = { fill: '#fbf3e6', line: '#b0893e', accent: '#b45309', sea: '#3b82a0' }

/** Draws one of our own temple-style sketches (the 120 × 64 paths used on the site) onto a canvas. */
export function drawSketch(ctx: CanvasRenderingContext2D, sketch: SketchChoice, x: number, y: number, scale: number, ink: SketchInk) {
  if (typeof Path2D === 'undefined') return
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.lineWidth = 1.1
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  for (const layer of SKETCH_PATHS[sketch.style]) {
    const path = new Path2D(layer.d)
    if (layer.kind === 'fill') {
      ctx.fillStyle = ink.fill
      ctx.fill(path)
      ctx.strokeStyle = ink.line
      ctx.stroke(path)
    } else if (layer.kind === 'line') {
      ctx.strokeStyle = ink.line
      ctx.stroke(path)
    } else {
      ctx.fillStyle = ink.accent
      ctx.strokeStyle = ink.accent
      ctx.fill(path)
      ctx.stroke(path)
    }
  }
  ctx.strokeStyle = ink.line
  ctx.stroke(new Path2D(GROUND_PATH))
  if (sketch.seaside) {
    ctx.strokeStyle = ink.sea
    ctx.stroke(new Path2D(SEASIDE_PATH))
  }
  ctx.restore()
}

/** Saves a canvas as a PNG, or opens the phone's share sheet with it where that works. */
export async function shareCanvasPng(
  canvas: HTMLCanvasElement,
  fileName: string,
  share: { text: string; title: string },
): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((value) => (value ? resolve(value) : reject(new Error('Could not make the image'))), 'image/png'),
  )
  const file = new File([blob], fileName, { type: 'image/png' })
  const data: ShareData = { files: [file], text: share.text, title: share.title }
  if (navigator.canShare?.(data) && navigator.share) {
    try {
      await navigator.share(data)
      return 'shared'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
    }
  }
  const href = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = href
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(href), 1000)
  return 'downloaded'
}
