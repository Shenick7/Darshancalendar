import type { UpcomingQuota } from '../types'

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
  return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;')
}

const encoder = new TextEncoder()

// RFC 5545: fold at 75 octets, never splitting a multi-byte UTF-8 character.
export function foldLine(line: string): string {
  if (encoder.encode(line).length <= 75) return line
  const chunks: string[] = []
  let current = ''
  let limit = 75
  for (const char of line) {
    if (encoder.encode(current + char).length > limit) {
      chunks.push(current)
      current = ` ${char}`
      limit = 75
    } else {
      current += char
    }
  }
  if (current) chunks.push(current)
  return chunks.join('\r\n')
}

export function buildQuotaIcs(quota: UpcomingQuota, now: Date = new Date()): string {
  const start = quota.opensAt
  const end = new Date(start.getTime() + 30 * 60 * 1000)
  const uid = `${quota.ruleId}-${toIcsUtc(start)}@darshancalendar.india`
  const prefix = quota.kind === 'daily-check' ? 'Check official site: ' : 'Expected: '
  const summary = `${prefix}${quota.templeName}: ${quota.title}`
  const description = [
    quota.kind === 'daily-check'
      ? `${quota.title} — daily check reminder for ${quota.forLabel}. This is not a confirmed quota opening; check the official portal.`
      : `Expected opening (trust confirms monthly): ${quota.title} for ${quota.forLabel}.`,
    quota.detail,
    `Book only on the official portal: ${quota.officialUrl}`,
    'DarshanCalendar India reminder. Verify the final notice on the official site.',
  ].join('\n')

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//DarshanCalendar India//Quota Reminder//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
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
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${quota.templeName}: ${quota.title}`,
    dates: `${toIcsUtc(start)}/${toIcsUtc(end)}`,
    ctz: 'Asia/Kolkata',
    details: [
      `${quota.title} for ${quota.forLabel}.`,
      quota.detail,
      `Book only on the official portal: ${quota.officialUrl}`,
      'DarshanCalendar India reminder. Verify the final notice on the official site.',
    ].join('\n'),
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

export function icsFileName(quota: UpcomingQuota): string {
  const stamp = toIcsUtc(quota.opensAt).slice(0, 8)
  return `${quota.templeId}-${quota.ruleId}-${stamp}.ics`
}

export function downloadQuotaIcs(quota: UpcomingQuota): void {
  const blob = new Blob([buildQuotaIcs(quota)], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = icsFileName(quota)
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
