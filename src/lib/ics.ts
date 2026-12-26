import type { UpcomingQuota } from '../types'
import { istDateStamp } from './ist'

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

export function toIcsUtc(date: Date): string {
  return (
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
  )
}

function escapeIcs(value: string): string {
  return value
    .replace(/\r\n|\r/g, '\n')
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
}

const encoder = new TextEncoder()

// RFC 5545: fold at 75 octets, never splitting a multi-byte UTF-8 character.
export function foldLine(line: string): string {
  if (encoder.encode(line).length <= 75) return line
  const chunks: string[] = []
  let current = ''
  const limit = 75
  for (const char of line) {
    if (encoder.encode(current + char).length > limit) {
      chunks.push(current)
      current = ` ${char}`
    } else {
      current += char
    }
  }
  if (current) chunks.push(current)
  return chunks.join('\r\n')
}

function buildVeventLines(quota: UpcomingQuota, now: Date): string[] {
  const start = quota.opensAt
  const end = new Date(start.getTime() + 30 * 60 * 1000)
  const uid = `${quota.ruleId}-${toIcsUtc(start)}@darshanslot`
  const prefix = quota.kind === 'daily-check' ? 'Check official site: ' : 'Expected: '
  const summary = `${prefix}${quota.templeName}: ${quota.title}`
  const description = [
    quota.kind === 'daily-check'
      ? `${quota.title} — daily check reminder for ${quota.forLabel}. This is not a confirmed quota opening; check the official portal.`
      : `Expected opening (trust confirms monthly): ${quota.title} for ${quota.forLabel}.`,
    quota.detail,
    `Book only on the official portal: ${quota.officialUrl}`,
    'Darshan Slot reminder. Verify the final notice on the official site.',
  ].join('\n')

  return [
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${toIcsUtc(now)}`,
    `DTSTART:${toIcsUtc(start)}`,
    `DTEND:${toIcsUtc(end)}`,
    'SEQUENCE:0',
    `SUMMARY:${escapeIcs(summary)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    `URL:${quota.officialUrl}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcs(`Tomorrow: ${summary} — verify on the official portal`)}`,
    'TRIGGER:-P1D',
    'END:VALARM',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcs(`In 15 minutes: ${summary}`)}`,
    'TRIGGER:-PT15M',
    'END:VALARM',
    'END:VEVENT',
  ]
}

export function buildQuotaIcs(quota: UpcomingQuota, now: Date = new Date()): string {
  return buildQuotaBundleIcs([quota], now)
}

/**
 * Multi-VEVENT RFC 5545 calendar bundle (e.g., all selected TTD 19th–24th quotas in one file).
 */
export interface FeedOptions {
  /** Calendar name shown in the user's calendar app when subscribing. */
  name: string
  description: string
}

export function buildQuotaBundleIcs(quotas: UpcomingQuota[], now: Date = new Date(), feed?: FeedOptions): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Darshan Slot//Quota Reminder//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...(feed
      ? [
          `X-WR-CALNAME:${escapeIcs(feed.name)}`,
          `X-WR-CALDESC:${escapeIcs(feed.description)}`,
          'X-WR-TIMEZONE:Asia/Kolkata',
          'REFRESH-INTERVAL;VALUE=DURATION:PT12H',
          'X-PUBLISHED-TTL:PT12H',
        ]
      : []),
    ...quotas.flatMap((quota) => buildVeventLines(quota, now)),
    'END:VCALENDAR',
  ]
  return `${lines.map(foldLine).join('\r\n')}\r\n`
}

/**
 * Google Calendar on Android cannot import .ics files, so offer a direct link too.
 * Times are sent in UTC (the trailing Z), and ctz shows them in IST.
 */
export function googleCalendarUrl(quota: UpcomingQuota): string {
  const start = quota.opensAt
  const end = new Date(start.getTime() + 30 * 60 * 1000)
  const prefix = quota.kind === 'daily-check' ? 'Check official site: ' : 'Expected: '
  const lead =
    quota.kind === 'daily-check'
      ? `Daily official-site check for ${quota.forLabel} (not a confirmed quota opening).`
      : `Expected opening (trust confirms monthly): ${quota.title} for ${quota.forLabel}.`
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${prefix}${quota.templeName}: ${quota.title}`,
    dates: `${toIcsUtc(start)}/${toIcsUtc(end)}`,
    ctz: 'Asia/Kolkata',
    details: [
      lead,
      quota.detail,
      `Book only on the official portal: ${quota.officialUrl}`,
      'Darshan Slot reminder. Verify the final notice on the official site.',
    ].join('\n'),
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

export function icsFileName(quota: UpcomingQuota): string {
  const stamp = istDateStamp(quota.opensAt)
  return `${quota.templeId}-${quota.ruleId}-${stamp}.ics`
}

export function bundleIcsFileName(quotas: UpcomingQuota[], slug = 'ttd-bundle'): string {
  const safeSlug = slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '') || 'bundle'
  const first = quotas[0]
  const stamp = first ? istDateStamp(first.opensAt) : istDateStamp(new Date())
  return `darshanslot-${safeSlug}-${stamp}.ics`
}

function triggerIcsDownload(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function downloadQuotaIcs(quota: UpcomingQuota): void {
  triggerIcsDownload(buildQuotaIcs(quota), icsFileName(quota))
}

export function downloadQuotaBundleIcs(quotas: UpcomingQuota[], slug = 'ttd-bundle'): void {
  if (quotas.length === 0) return
  triggerIcsDownload(buildQuotaBundleIcs(quotas), bundleIcsFileName(quotas, slug))
}
