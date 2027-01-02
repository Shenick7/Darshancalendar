import { escapeIcs, foldLine, toIcsUtc } from './ics'
import { istDateStamp } from './ist'
import type { TtdReleaseAlert } from './ttdAlerts'
import { TTD_BOOKING_URL } from './ttdAlerts'

const HOUR_MS = 60 * 60 * 1000

function summaryFor(alert: TtdReleaseAlert): string {
  const prefix = alert.status === 'confirmed' ? 'Confirmed' : 'Expected, not confirmed'
  return `${prefix}: TTD ${alert.title}`
}

function vevent(alert: TtdReleaseAlert, now: Date): string[] {
  if (!alert.opensAt) return []
  const start = alert.opensAt
  const end = new Date(start.getTime() + 30 * 60 * 1000)
  const alarmAt = new Date(start.getTime() - HOUR_MS)
  const summary = summaryFor(alert)
  const description = [
    alert.status === 'confirmed'
      ? `TTD has published this release time: ${alert.title}${alert.forLabel ? ` for ${alert.forLabel}` : ''}.`
      : `Expected, not confirmed: ${alert.title}${alert.forLabel ? ` for ${alert.forLabel}` : ''}. TTD confirms each month's dates in its own notice.`,
    alert.opensAt ? `Release time shown: ${alert.opensAtIstLabel ?? start.toISOString()} IST.` : '',
    alert.source ? `Source: ${alert.source}` : '',
    alert.sourceUrl ? `Notice: ${alert.sourceUrl}` : '',
    `Book only on the official portal: ${TTD_BOOKING_URL}`,
    'Darshan Slot reminder. Verify the final notice on the official site.',
    `Alarm set for 1 hour before release (${alarmAt.toISOString()}).`,
  ]
    .filter(Boolean)
    .join('\n')

  return [
    'BEGIN:VEVENT',
    `UID:${alert.ruleId}-${toIcsUtc(start)}-hour@darshanslot`,
    `DTSTAMP:${toIcsUtc(now)}`,
    `DTSTART:${toIcsUtc(start)}`,
    `DTEND:${toIcsUtc(end)}`,
    'SEQUENCE:0',
    `SUMMARY:${escapeIcs(summary)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    `URL:${TTD_BOOKING_URL}`,
    `LOCATION:${escapeIcs(TTD_BOOKING_URL)}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcs(`In 1 hour: ${summary}. Book only at ${TTD_BOOKING_URL}`)}`,
    'TRIGGER:-PT1H',
    'END:VALARM',
    'END:VEVENT',
  ]
}

/** iPhone Calendar file: one alarm, 1 hour before release, with the official booking link. */
export function buildTtdReleaseIcs(alerts: TtdReleaseAlert[], now: Date = new Date()): string {
  const dated = alerts.filter((alert) => alert.opensAt && alert.status !== 'unannounced')
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Darshan Slot//TTD Release Alerts//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:TTD release-day alerts',
    'X-WR-TIMEZONE:Asia/Kolkata',
    ...dated.flatMap((alert) => vevent(alert, now)),
    'END:VCALENDAR',
  ]
  return `${lines.map(foldLine).join('\r\n')}\r\n`
}

export function ttdReleaseIcsFileName(alert: TtdReleaseAlert): string {
  const stamp = alert.opensAt ? istDateStamp(alert.opensAt) : 'undated'
  return `darshanslot-ttd-${alert.ruleId}-${stamp}.ics`
}

export function downloadTtdReleaseIcs(alerts: TtdReleaseAlert[], filename: string): void {
  const dated = alerts.filter((alert) => alert.opensAt && alert.status !== 'unannounced')
  if (dated.length === 0) return
  const blob = new Blob([buildTtdReleaseIcs(dated)], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
