import type { UpcomingQuota } from '../types'
import { countdownAllowed } from './trust'
import { formatCountdown, formatIstDate, formatIstDayMonth, formatIstTime } from './ist'
import { SITE_URL, templeUrl } from './site'

export const CARD_SIZE = 1080

export interface ShareCardModel {
  kicker: string
  temple: string
  title: string
  forLine: string
  date: string
  time: string
  countdown: string
  status: string
  safety: string
  cta: string
  link: string
  credit: string
  url: string
  fileName: string
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

/** Everything the image says, worked out without touching the DOM so it can be tested. */
export function buildShareCardModel(quota: UpcomingQuota, now: Date = new Date()): ShareCardModel {
  const msUntil = quota.opensAt.getTime() - now.getTime()
  const countdown =
    msUntil <= 0
      ? `Opened · check what is left on ${quota.officialDomain}`
      : countdownAllowed(quota.sourceKind)
        ? `${formatCountdown(msUntil).replace(/^in /, '')} to go · as of ${formatIstDayMonth(now)}`
        : `Date not yet confirmed by the trust · as of ${formatIstDayMonth(now)}`
  const stamp = new Date(quota.opensAt.getTime() + 330 * 60 * 1000)
  const day = `${stamp.getUTCFullYear()}${pad(stamp.getUTCMonth() + 1)}${pad(stamp.getUTCDate())}`
  return {
    kicker: msUntil > 0 ? 'DARSHAN QUOTA OPENS' : 'DARSHAN QUOTA OPENED',
    temple: quota.templeName,
    title: quota.title,
    forLine: `For ${quota.forLabel}`,
    date: formatIstDate(quota.opensAt),
    time: `${formatIstTime(quota.opensAt)} IST`,
    countdown,
    status: quota.source ? `Expected date · confirm on ${quota.officialDomain}` : `Official date · ${quota.officialDomain}`,
    safety: `Book only on ${quota.officialDomain}. Never pay agents.`,
    cta: 'Set a free reminder',
    link: SITE_URL.replace(/^https?:\/\//, ''),
    credit: 'A Shenick Jain Product',
    url: templeUrl(quota.templeId),
    fileName: `darshanslot-${quota.templeId}-${quota.ruleId}-${day}.png`,
  }
}

/** Greedy word wrap. `measure` returns a width in the same units as `maxWidth`. */
export function wrapText(text: string, maxWidth: number, measure: (value: string) => number, maxLines = 3): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const next = current ? `${current} ${word}` : word
    if (measure(next) <= maxWidth || !current) {
      current = next
    } else {
      lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)
  if (lines.length <= maxLines) return lines
  const kept = lines.slice(0, maxLines)
  let last = kept[maxLines - 1]
  while (last.length > 1 && measure(`${last}…`) > maxWidth) last = last.slice(0, -1).trimEnd()
  kept[maxLines - 1] = `${last}…`
  return kept
}

const SERIF = '"Cormorant Garamond", Georgia, serif'
const SANS = '"Source Sans 3", "Segoe UI", Roboto, sans-serif'

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/** A simple stepped temple-tower outline, drawn faintly behind the heading. */
function drawTower(ctx: CanvasRenderingContext2D, cx: number, base: number, scale: number) {
  ctx.save()
  ctx.globalAlpha = 0.16
  ctx.fillStyle = '#e8c47a'
  const tiers = 6
  for (let index = 0; index < tiers; index += 1) {
    const width = (220 - index * 30) * scale
    const height = 34 * scale
    const y = base - (index + 1) * height
    ctx.fillRect(cx - width / 2, y, width, height - 6 * scale)
  }
  const topY = base - tiers * 34 * scale
  ctx.beginPath()
  ctx.moveTo(cx - 30 * scale, topY)
  ctx.lineTo(cx, topY - 60 * scale)
  ctx.lineTo(cx + 30 * scale, topY)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

export function drawShareCard(ctx: CanvasRenderingContext2D, model: ShareCardModel): void {
  const S = CARD_SIZE
  const pad = 80
  const inner = S - pad * 2

  ctx.fillStyle = '#faf7f2'
  ctx.fillRect(0, 0, S, S)

  // Maroon header band with the temple name.
  const bandH = 400
  const grad = ctx.createLinearGradient(0, 0, 0, bandH)
  grad.addColorStop(0, '#7a1f2b')
  grad.addColorStop(1, '#54141d')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, S, bandH)
  drawTower(ctx, S - 190, bandH - 10, 1.2)

  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#f5c26b'
  ctx.font = `700 30px ${SANS}`
  ctx.fillText(model.kicker.split('').join(String.fromCharCode(8202)), pad, 128)

  ctx.fillStyle = '#ffffff'
  ctx.font = `700 96px ${SERIF}`
  const templeLines = wrapText(model.temple, inner - 230, (v) => ctx.measureText(v).width, 1)
  ctx.fillText(templeLines[0], pad, 228)

  ctx.font = `600 40px ${SANS}`
  ctx.fillStyle = '#f7e6d0'
  // Keep clear of the tower on the right.
  const titleLines = wrapText(model.title, inner - 230, (v) => ctx.measureText(v).width, 2)
  titleLines.forEach((line, index) => ctx.fillText(line, pad, 292 + index * 50))

  // Date block.
  let y = bandH + 92
  ctx.fillStyle = '#6b5b50'
  ctx.font = `600 34px ${SANS}`
  ctx.fillText(model.forLine, pad, y)

  y += 92
  ctx.fillStyle = '#2a211c'
  ctx.font = `700 76px ${SERIF}`
  ctx.fillText(model.date, pad, y)

  y += 80
  ctx.fillStyle = '#7a1f2b'
  ctx.font = `700 60px ${SANS}`
  ctx.fillText(model.time, pad, y)

  y += 60
  ctx.fillStyle = '#b45309'
  ctx.font = `700 34px ${SANS}`
  ctx.fillText(wrapText(model.countdown, inner, (v) => ctx.measureText(v).width, 1)[0], pad, y)

  // Status chip.
  y += 40
  ctx.font = `600 28px ${SANS}`
  const chip = wrapText(model.status, inner - 40, (v) => ctx.measureText(v).width, 1)[0]
  const chipW = Math.min(inner, ctx.measureText(chip).width + 40)
  ctx.fillStyle = '#fff1d6'
  roundRect(ctx, pad, y, chipW, 52, 26)
  ctx.fill()
  ctx.fillStyle = '#8a4b08'
  ctx.fillText(chip, pad + 20, y + 36)

  y += 100
  ctx.fillStyle = '#6b5b50'
  ctx.font = `400 30px ${SANS}`
  ctx.fillText(wrapText(model.safety, inner, (v) => ctx.measureText(v).width, 1)[0], pad, y)

  // Footer.
  const footY = S - 70
  ctx.strokeStyle = '#e4d5c3'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(pad, footY - 62)
  ctx.lineTo(S - pad, footY - 62)
  ctx.stroke()
  ctx.fillStyle = '#7a1f2b'
  ctx.font = `700 32px ${SANS}`
  ctx.fillText(`${model.cta}: ${model.link}`, pad, footY - 12)
  ctx.fillStyle = '#6b5b50'
  ctx.font = `400 24px ${SANS}`
  ctx.fillText(model.credit, pad, footY + 24)
}

/** Draws the card on a canvas and returns it as a PNG file. Browser only. */
export async function renderShareCardFile(model: ShareCardModel): Promise<File> {
  if (document.fonts?.ready) await document.fonts.ready
  const canvas = document.createElement('canvas')
  canvas.width = CARD_SIZE
  canvas.height = CARD_SIZE
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is not available')
  drawShareCard(ctx, model)
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((value) => (value ? resolve(value) : reject(new Error('Could not make the image'))), 'image/png'),
  )
  return new File([blob], model.fileName, { type: 'image/png' })
}

export type ShareOutcome = 'shared' | 'downloaded' | 'cancelled'

/** Opens the phone's share sheet with the image where it can; otherwise saves the PNG. */
export async function shareCardImage(model: ShareCardModel, text: string): Promise<ShareOutcome> {
  const file = await renderShareCardFile(model)
  const data: ShareData = { files: [file], text: `${text}\n${model.url}`, title: `${model.temple}: ${model.title}` }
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
  link.download = model.fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(href), 1000)
  return 'downloaded'
}
