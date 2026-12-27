import type { QuotaRule, SourceKind, Temple } from '../types'
import { GROUND_PATH, SEASIDE_PATH, SKETCH_PATHS, sketchFor } from '../data/sketches'
import { dressRuleFor } from '../data/devotee'
import { displayTempleName, intlTag, quotaTitle, templeProse, trustLabel, type Locale, type Translator } from '../i18n'
import { addIstMonths, formatIstDateTime, formatIstTime, getIstParts, istWallTimeToUtc } from './ist'
import { trustFromSourceKind } from './trust'
import { SITE_URL, templeUrl } from './site'
import { wrapText } from './shareCard'

/**
 * The Yatra card: one portrait image a family shares in its WhatsApp group.
 * It says, for one temple and one visit date, when each booking opens, what to
 * wear, what to carry and the timings. Everything is worked out from the data the
 * site already shows, with the same Expected / Reported labels.
 */

export const YATRA_W = 1080
export const YATRA_H = 1500

export interface YatraGroup {
  adults: number
  seniors: number
  children: number
}

export interface YatraBooking {
  ruleId: string
  title: string
  /** Undefined for a release that happens every day. */
  opensAt?: Date
  /** Daily releases: the time of day, in IST. */
  dailyAt?: string
  /** The opening time for this visit has already passed. */
  opened: boolean
  sourceKind?: SourceKind
}

/** Parses YYYY-MM-DD. Returns undefined for anything else. */
export function parseVisitDate(value: string): { year: number; month: number; day: number } | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return undefined
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const probe = new Date(Date.UTC(year, month - 1, day))
  if (probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day) return undefined
  return { year, month, day }
}

/** Today's date in IST as YYYY-MM-DD, moved on by `days`. */
export function istDateInput(now: Date, days = 0): string {
  const shifted = getIstParts(new Date(now.getTime() + days * 86_400_000))
  return `${shifted.year}-${String(shifted.month).padStart(2, '0')}-${String(shifted.day).padStart(2, '0')}`
}

function openingForVisit(rule: QuotaRule, visit: { year: number; month: number; day: number }): Date | undefined {
  const cadence = rule.cadence
  if (cadence.kind === 'monthly' || cadence.kind === 'monthStart') {
    const booking = addIstMonths(visit.year, visit.month, -cadence.monthsAhead)
    const day = cadence.kind === 'monthly' ? cadence.day : 1
    return istWallTimeToUtc(booking.year, booking.month, day, cadence.hour, cadence.minute)
  }
  if (cadence.kind === 'daysAhead') {
    return new Date(istWallTimeToUtc(visit.year, visit.month, visit.day, cadence.hour, cadence.minute).getTime() - cadence.days * 86_400_000)
  }
  return undefined
}

/**
 * When each dated booking opens for a visit on `visitDate`. Only rules with a date we
 * stand behind ("expected") are used; one-off releases tied to a festival are left out,
 * because we cannot tell whether they cover the visit date.
 */
export function bookingsForVisit(temple: Temple, visitDate: string, now: Date = new Date(), tag = 'en-IN'): YatraBooking[] {
  const visit = parseVisitDate(visitDate)
  if (!visit) return []
  const rows: YatraBooking[] = []
  for (const rule of temple.quotas) {
    if (rule.status !== 'expected') continue
    if (rule.cadence.kind === 'daily') {
      const at = istWallTimeToUtc(2026, 1, 1, rule.cadence.hour, rule.cadence.minute)
      rows.push({ ruleId: rule.id, title: rule.title, dailyAt: formatIstTime(at, tag), opened: false, sourceKind: rule.sourceKind })
      continue
    }
    const opensAt = openingForVisit(rule, visit)
    if (!opensAt) continue
    rows.push({ ruleId: rule.id, title: rule.title, opensAt, opened: opensAt.getTime() <= now.getTime(), sourceKind: rule.sourceKind })
  }
  return rows.sort((a, b) => (a.opensAt?.getTime() ?? Infinity) - (b.opensAt?.getTime() ?? Infinity))
}

export interface YatraCardModel {
  kicker: string
  temple: string
  fullName: string
  place: string
  sketch: ReturnType<typeof sketchFor>
  date: string
  group: string
  bookTitle: string
  bookings: Array<{ when: string; what: string }>
  bookEmpty?: string
  wearTitle: string
  wear: string
  carryTitle: string
  carry: string
  timingsTitle: string
  timings: string
  unofficial: string
  cta: string
  credit: string
  url: string
  fileName: string
  shareText: string
}

export function pilgrimCount(group: YatraGroup): number {
  return Math.max(0, group.adults) + Math.max(0, group.seniors) + Math.max(0, group.children)
}

export function buildYatraCardModel(input: {
  temple: Temple
  visitDate: string
  group: YatraGroup
  locale: Locale
  t: Translator
  now?: Date
  /** A booking the family cares about most; it goes first on the card. */
  focusRuleId?: string
}): YatraCardModel {
  const { temple, visitDate, group, locale, t } = input
  const now = input.now ?? new Date()
  const tag = intlTag(locale)
  const names = displayTempleName(locale, temple)
  const visit = parseVisitDate(visitDate)
  const date = visit
    ? new Intl.DateTimeFormat(tag, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
        new Date(Date.UTC(visit.year, visit.month - 1, visit.day, 12)),
      )
    : visitDate

  const groupParts = [
    group.adults > 0 ? t('yatraAdultsCount', { n: group.adults }) : '',
    group.seniors > 0 ? t('yatraSeniorsCount', { n: group.seniors }) : '',
    group.children > 0 ? t('yatraChildrenCount', { n: group.children }) : '',
  ].filter(Boolean)

  const allRows = bookingsForVisit(temple, visitDate, now, tag)
  const focused = input.focusRuleId ? allRows.filter((row) => row.ruleId === input.focusRuleId) : []
  const bookings = [...focused, ...allRows.filter((row) => !focused.includes(row))]
    .slice(0, 3)
    .map((row) => {
      const what = `${quotaTitle(locale, row.ruleId) ?? row.title} · ${trustLabel(t, trustFromSourceKind(row.sourceKind).kind)}`
      if (row.dailyAt) return { when: t('yatraDailyAt', { time: row.dailyAt }), what }
      if (row.opened) return { when: t('yatraAlreadyOpen', { domain: temple.officialDomain }), what }
      return { when: `${formatIstDateTime(row.opensAt as Date, tag)}`, what }
    })

  const dress = dressRuleFor(temple.id)
  const wear =
    dress && locale === 'en' ? `${t('dressMen')}: ${dress.men.wear}. ${t('dressWomen')}: ${dress.women.wear}.` : templeProse(locale, temple, 'dressCode')

  const count = pilgrimCount(group)
  const carry = `${t('yatraCarryEach', { n: count })} ${templeProse(locale, temple, 'idProof')}`
  const site = SITE_URL.replace(/^https?:\/\//, '')
  const url = templeUrl(temple.id)

  return {
    kicker: t('yatraKicker'),
    temple: names.short,
    fullName: names.name,
    place: `${names.place} · ${names.deity}`,
    sketch: sketchFor(temple.id),
    date,
    group: groupParts.join(' · '),
    bookTitle: t('yatraBookTitle'),
    bookings,
    bookEmpty: bookings.length === 0 ? t('yatraNoDated', { domain: temple.officialDomain }) : undefined,
    wearTitle: t('whatToWearTitle'),
    wear,
    carryTitle: t('yatraCarryTitle'),
    carry,
    timingsTitle: t('darshanTimings'),
    timings: templeProse(locale, temple, 'darshanTimings'),
    unofficial: t('yatraUnofficial', { domain: temple.officialDomain }),
    cta: t('yatraCta', { site }),
    credit: 'A Shenick Jain Product',
    url,
    fileName: `darshanslot-yatra-${temple.id}-${visitDate}.png`,
    shareText: t('yatraShareText', { name: names.name, date }),
  }
}

const SERIF = '"Cormorant Garamond", Georgia, serif'
const SANS = '"Source Sans 3", "Noto Sans", "Segoe UI", Roboto, sans-serif'

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/** Draws our own temple-style sketch (the same paths as on the site) in light lines on the maroon band. */
function drawSketch(ctx: CanvasRenderingContext2D, sketch: YatraCardModel['sketch'], x: number, y: number, scale: number) {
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
      ctx.fillStyle = 'rgba(250, 236, 214, 0.16)'
      ctx.fill(path)
      ctx.strokeStyle = '#e8c47a'
      ctx.stroke(path)
    } else if (layer.kind === 'line') {
      ctx.strokeStyle = '#e8c47a'
      ctx.stroke(path)
    } else {
      ctx.fillStyle = '#f5a54a'
      ctx.strokeStyle = '#f5a54a'
      ctx.fill(path)
      ctx.stroke(path)
    }
  }
  ctx.strokeStyle = '#e8c47a'
  ctx.stroke(new Path2D(GROUND_PATH))
  if (sketch.seaside) {
    ctx.strokeStyle = '#9fd0e0'
    ctx.stroke(new Path2D(SEASIDE_PATH))
  }
  ctx.restore()
}

export function drawYatraCard(ctx: CanvasRenderingContext2D, model: YatraCardModel): void {
  const W = YATRA_W
  const H = YATRA_H
  const pad = 72
  const inner = W - pad * 2
  const measure = (value: string) => ctx.measureText(value).width
  ctx.textBaseline = 'alphabetic'

  ctx.fillStyle = '#faf7f2'
  ctx.fillRect(0, 0, W, H)

  // Maroon band: who and where.
  const bandH = 430
  const grad = ctx.createLinearGradient(0, 0, 0, bandH)
  grad.addColorStop(0, '#7a1f2b')
  grad.addColorStop(1, '#54141d')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, bandH)
  drawSketch(ctx, model.sketch, W - pad - 330, 70, 2.75)

  ctx.fillStyle = '#f5c26b'
  ctx.font = `700 30px ${SANS}`
  ctx.fillText(model.kicker, pad, 112)

  ctx.fillStyle = '#ffffff'
  ctx.font = `700 84px ${SERIF}`
  ctx.fillText(wrapText(model.temple, inner - 350, measure, 1)[0], pad, 208)

  ctx.fillStyle = '#f7e6d0'
  ctx.font = `600 30px ${SANS}`
  wrapText(model.fullName, inner - 350, measure, 2).forEach((line, index) => ctx.fillText(line, pad, 268 + index * 38))
  ctx.font = `400 28px ${SANS}`
  ctx.fillText(wrapText(model.place, inner, measure, 1)[0], pad, bandH - 40)

  // The visit.
  let y = bandH + 88
  ctx.fillStyle = '#2a211c'
  ctx.font = `700 60px ${SERIF}`
  ctx.fillText(wrapText(model.date, inner, measure, 1)[0], pad, y)
  if (model.group) {
    y += 50
    ctx.fillStyle = '#6b5b50'
    ctx.font = `600 32px ${SANS}`
    ctx.fillText(wrapText(model.group, inner, measure, 1)[0], pad, y)
  }

  const section = (title: string) => {
    y += 66
    ctx.fillStyle = '#b45309'
    ctx.font = `700 26px ${SANS}`
    ctx.fillText(title.toLocaleUpperCase(), pad, y)
  }

  section(model.bookTitle)
  if (model.bookings.length > 0) {
    for (const row of model.bookings) {
      y += 44
      ctx.fillStyle = '#7a1f2b'
      ctx.font = `700 32px ${SANS}`
      ctx.fillText(wrapText(row.when, inner, measure, 1)[0], pad, y)
      y += 36
      ctx.fillStyle = '#3d322b'
      ctx.font = `400 28px ${SANS}`
      ctx.fillText(wrapText(row.what, inner, measure, 1)[0], pad, y)
    }
  } else if (model.bookEmpty) {
    ctx.fillStyle = '#3d322b'
    ctx.font = `400 28px ${SANS}`
    for (const line of wrapText(model.bookEmpty, inner, measure, 2)) {
      y += 38
      ctx.fillText(line, pad, y)
    }
  }

  // Footer: honest about what we are, and where to plan.
  const footTop = H - 190
  const block = (title: string, text: string, lines: number) => {
    const fits = Math.min(lines, Math.floor((footTop - 30 - (y + 66)) / 38))
    if (fits < 1) return
    section(title)
    ctx.fillStyle = '#3d322b'
    ctx.font = `400 28px ${SANS}`
    for (const line of wrapText(text, inner, measure, fits)) {
      y += 38
      ctx.fillText(line, pad, y)
    }
  }
  block(model.wearTitle, model.wear, 3)
  block(model.carryTitle, model.carry, 2)
  block(model.timingsTitle, model.timings, 3)

  ctx.font = `600 26px ${SANS}`
  const pill = wrapText(model.unofficial, inner - 44, measure, 1)[0]
  const pillW = Math.min(inner, measure(pill) + 44)
  ctx.fillStyle = '#fff1d6'
  roundRect(ctx, pad, footTop, pillW, 52, 26)
  ctx.fill()
  ctx.strokeStyle = '#b45309'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.fillStyle = '#7c3a06'
  ctx.fillText(pill, pad + 22, footTop + 35)

  ctx.strokeStyle = '#e4d5c3'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(pad, H - 112)
  ctx.lineTo(W - pad, H - 112)
  ctx.stroke()
  ctx.fillStyle = '#7a1f2b'
  ctx.font = `700 32px ${SANS}`
  ctx.fillText(wrapText(model.cta, inner, measure, 1)[0], pad, H - 64)
  ctx.fillStyle = '#6b5b50'
  ctx.font = `400 24px ${SANS}`
  ctx.fillText(model.credit, pad, H - 30)
}

/** Draws the card and returns it as a PNG. Browser only. */
export async function renderYatraCard(model: YatraCardModel): Promise<{ file: File; dataUrl: string }> {
  if (document.fonts?.ready) await document.fonts.ready
  const canvas = document.createElement('canvas')
  canvas.width = YATRA_W
  canvas.height = YATRA_H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is not available')
  drawYatraCard(ctx, model)
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((value) => (value ? resolve(value) : reject(new Error('Could not make the image'))), 'image/png'),
  )
  return { file: new File([blob], model.fileName, { type: 'image/png' }), dataUrl: canvas.toDataURL('image/png') }
}

export type YatraShareOutcome = 'shared' | 'downloaded' | 'cancelled'

/** Opens the phone's share sheet with the card where it can; otherwise saves the PNG. */
export async function shareYatraCard(file: File, model: YatraCardModel): Promise<YatraShareOutcome> {
  const data: ShareData = { files: [file], text: `${model.shareText}\n${model.url}`, title: model.temple }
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
