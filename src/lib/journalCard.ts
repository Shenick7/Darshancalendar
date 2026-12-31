import type { Temple } from '../types'
import { sketchFor } from '../data/sketches'
import { displayTempleName, intlTag, type Locale, type Translator } from '../i18n'
import { SITE_URL } from './site'
import { visitedInOrder, journalSummary, type Journal } from './journal'
import { INK_ON_PAPER, drawSketch, shareCanvasPng } from './sketchCanvas'
import { wrapText } from './shareCard'
import { dateFormat } from './dateFormat'

export const JOURNAL_W = 1080
export const JOURNAL_H = 1350
const COLS = 3
const MAX_STAMPS = 9

const SERIF = '"Cormorant Garamond", Georgia, serif'
const SANS = '"Source Sans 3", "Noto Sans", "Segoe UI", Roboto, sans-serif'

export interface JournalCardModel {
  title: string
  count: string
  jyoti: string
  stamps: Array<{ name: string; when: string; sketch: ReturnType<typeof sketchFor> }>
  more?: string
  foot: string
  credit: string
}

export function buildJournalCardModel(journal: Journal, temples: Temple[], locale: Locale, t: Translator): JournalCardModel {
  const summary = journalSummary(journal, temples)
  const tag = intlTag(locale)
  const list = visitedInOrder(journal, temples)
  const stamps = list.slice(0, MAX_STAMPS).map(({ temple, date }) => {
    const [year, month] = date.split('-').map(Number)
    return {
      name: displayTempleName(locale, temple).short,
      when: dateFormat(tag, { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(year, month - 1, 15))),
      sketch: sketchFor(temple.id),
    }
  })
  return {
    title: t('jnCardTitle'),
    count: t('jnCount', { n: summary.visited, total: summary.total }),
    jyoti: t('jnJyoti', { n: summary.jyotirlingas, total: summary.jyotirlingaTotal }),
    stamps,
    more: list.length > MAX_STAMPS ? t('jnMore', { n: list.length - MAX_STAMPS }) : undefined,
    foot: t('jnCardFoot', { site: SITE_URL.replace(/^https?:\/\//, '') }),
    credit: 'A Shenick Jain Product',
  }
}

export function drawJournalCard(ctx: CanvasRenderingContext2D, model: JournalCardModel): void {
  const W = JOURNAL_W
  const H = JOURNAL_H
  const pad = 72
  const measure = (value: string) => ctx.measureText(value).width
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#faf7f2'
  ctx.fillRect(0, 0, W, H)

  const grad = ctx.createLinearGradient(0, 0, 0, 300)
  grad.addColorStop(0, '#7a1f2b')
  grad.addColorStop(1, '#54141d')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, 300)
  ctx.fillStyle = '#f5c26b'
  ctx.font = `700 30px ${SANS}`
  ctx.fillText(model.title, pad, 104)
  ctx.fillStyle = '#ffffff'
  ctx.font = `700 80px ${SERIF}`
  ctx.fillText(wrapText(model.count, W - pad * 2, measure, 1)[0], pad, 196)
  ctx.fillStyle = '#f7e6d0'
  ctx.font = `600 32px ${SANS}`
  ctx.fillText(wrapText(model.jyoti, W - pad * 2, measure, 1)[0], pad, 256)

  // Stamps: a round seal per temple with its sketch, name and month.
  const cellW = (W - pad * 2) / COLS
  const cellH = 270
  const top = 340
  model.stamps.forEach((stamp, index) => {
    const col = index % COLS
    const row = Math.floor(index / COLS)
    const cx = pad + col * cellW + cellW / 2
    const cy = top + row * cellH + 100
    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, cy, 92, 0, Math.PI * 2)
    ctx.fillStyle = '#fff8ec'
    ctx.fill()
    ctx.lineWidth = 4
    ctx.strokeStyle = '#b0893e'
    ctx.stroke()
    ctx.setLineDash([6, 8])
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(cx, cy, 80, 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
    drawSketch(ctx, stamp.sketch, cx - 66, cy - 46, 1.1, INK_ON_PAPER)
    ctx.textAlign = 'center'
    ctx.fillStyle = '#7a1f2b'
    ctx.font = `700 28px ${SANS}`
    ctx.fillText(wrapText(stamp.name, cellW - 16, measure, 1)[0], cx, cy + 132)
    ctx.fillStyle = '#6b5b50'
    ctx.font = `400 24px ${SANS}`
    ctx.fillText(stamp.when, cx, cy + 164)
    ctx.textAlign = 'left'
  })
  if (model.more) {
    ctx.fillStyle = '#b45309'
    ctx.font = `700 30px ${SANS}`
    ctx.fillText(model.more, pad, H - 150)
  }

  ctx.strokeStyle = '#e4d5c3'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(pad, H - 112)
  ctx.lineTo(W - pad, H - 112)
  ctx.stroke()
  ctx.fillStyle = '#7a1f2b'
  ctx.font = `700 32px ${SANS}`
  ctx.fillText(wrapText(model.foot, W - pad * 2, measure, 1)[0], pad, H - 64)
  ctx.fillStyle = '#6b5b50'
  ctx.font = `400 24px ${SANS}`
  ctx.fillText(model.credit, pad, H - 30)
}

/** Draws and shares (or saves) the journal picture. Browser only. */
export async function shareJournal(journal: Journal, temples: Temple[], locale: Locale, t: Translator) {
  if (document.fonts?.ready) await document.fonts.ready
  const model = buildJournalCardModel(journal, temples, locale, t)
  const canvas = document.createElement('canvas')
  canvas.width = JOURNAL_W
  canvas.height = JOURNAL_H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is not available')
  drawJournalCard(ctx, model)
  const summary = journalSummary(journal, temples)
  return shareCanvasPng(canvas, 'darshanslot-journal.png', {
    text: `${t('jnShareText', { n: summary.visited })}\n${SITE_URL}`,
    title: model.title,
  })
}
