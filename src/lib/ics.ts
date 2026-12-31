import type { UpcomingQuota } from '../types'
import { istDateStamp } from './ist'
import { localizeForLabel, proseTemplate, quotaDetail, quotaTitle, templeName, type Locale } from '../i18n'

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

export function toIcsUtc(date: Date): string {
  return (
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
  )
}

export function escapeIcs(value: string): string {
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

/** The calendar title prefix and first description line follow the date's trust label. */
function trustPrefix(quota: UpcomingQuota, locale: Locale): string {
  if (quota.kind === 'daily-check') return proseTemplate(locale, 'icsPrefixCheck', {}, 'Check official site: ')
  if (quota.sourceKind === 'news-report') return proseTemplate(locale, 'icsPrefixReported', {}, 'Reported: ')
  if (quota.sourceKind === 'official-notice') return proseTemplate(locale, 'icsPrefixConfirmed', {}, 'Confirmed: ')
  return proseTemplate(locale, 'icsPrefixExpected', {}, 'Expected: ')
}

function trustLead(quota: UpcomingQuota, locale: Locale, title: string, label: string): string {
  if (quota.sourceKind === 'news-report')
    return proseTemplate(locale, 'icsReportedDescription', { title, label }, `Reported by the press, not yet confirmed by the trust: ${quota.title} for ${quota.forLabel}.`)
  if (quota.sourceKind === 'official-notice')
    return proseTemplate(locale, 'icsConfirmedDescription', { title, label }, `Confirmed by the trust: ${quota.title} for ${quota.forLabel}.`)
  return proseTemplate(locale, 'icsExpectedDescription', { title, label }, `Expected opening (trust confirms monthly): ${quota.title} for ${quota.forLabel}.`)
}

function sourceLines(quota: UpcomingQuota, locale: Locale): string[] {
  return quota.sourceUrl ? [proseTemplate(locale, 'icsSourceLink', { url: quota.sourceUrl }, `Source: ${quota.sourceUrl}`)] : []
}

function buildVeventLines(quota: UpcomingQuota, now: Date, locale: Locale = 'en'): string[] {
  const start = quota.opensAt
  const end = new Date(start.getTime() + 30 * 60 * 1000)
  const uid = `${quota.ruleId}-${toIcsUtc(start)}@darshanslot`
  const prefix = trustPrefix(quota, locale)
  const title = quotaTitle(locale, quota.ruleId) ?? quota.title
  const temple = templeName(locale, quota.templeId)?.short ?? quota.templeName
  const label = localizeForLabel(locale, quota.forLabel)
  const summary = `${prefix}${temple}: ${title}`
  const description = [
    quota.kind === 'daily-check'
      ? proseTemplate(locale, 'icsCheckDescription', { title, label }, `${quota.title} — daily check reminder for ${quota.forLabel}. This is not a confirmed quota opening; check the official portal.`)
      : trustLead(quota, locale, title, label),
    quotaDetail(locale, quota.ruleId) ?? quota.detail,
    ...sourceLines(quota, locale),
    proseTemplate(locale, 'icsBookOnly', { url: quota.officialUrl }, `Book only on the official portal: ${quota.officialUrl}`),
    proseTemplate(locale, 'icsReminder', {}, 'Darshan Slot reminder. Verify the final notice on the official site.'),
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
    `DESCRIPTION:${escapeIcs(proseTemplate(locale, 'icsAlarmDay', { summary }, `Tomorrow: ${summary} — verify on the official portal`))}`,
    'TRIGGER:-P1D',
    'END:VALARM',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcs(proseTemplate(locale, 'icsAlarm15', { summary }, `In 15 minutes: ${summary}`))}`,
    'TRIGGER:-PT15M',
    'END:VALARM',
    'END:VEVENT',
  ]
}

export function buildQuotaIcs(quota: UpcomingQuota, now: Date = new Date(), locale: Locale = 'en'): string {
  return buildQuotaBundleIcs([quota], now, undefined, locale)
}

/**
 * Multi-VEVENT RFC 5545 calendar bundle (e.g., all selected TTD 19th–24th quotas in one file).
 */
export interface FeedOptions {
  /** Calendar name shown in the user's calendar app when subscribing. */
  name: string
  description: string
}

export function buildQuotaBundleIcs(quotas: UpcomingQuota[], now: Date = new Date(), feed?: FeedOptions, locale: Locale = 'en'): string {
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
    ...quotas.flatMap((quota) => buildVeventLines(quota, now, locale)),
    'END:VCALENDAR',
  ]
  return `${lines.map(foldLine).join('\r\n')}\r\n`
}

/**
 * Google Calendar on Android cannot import .ics files, so offer a direct link too.
 * Times are sent in UTC (the trailing Z), and ctz shows them in IST.
 */
export function googleCalendarUrl(quota: UpcomingQuota, locale: Locale = 'en'): string {
  const start = quota.opensAt
  const end = new Date(start.getTime() + 30 * 60 * 1000)
  const prefix = trustPrefix(quota, locale)
  const title = quotaTitle(locale, quota.ruleId) ?? quota.title
  const temple = templeName(locale, quota.templeId)?.short ?? quota.templeName
  const label = localizeForLabel(locale, quota.forLabel)
  const lead =
    quota.kind === 'daily-check'
      ? proseTemplate(locale, 'gcalCheck', { label }, `Daily official-site check for ${quota.forLabel} (not a confirmed quota opening).`)
      : trustLead(quota, locale, title, label)
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${prefix}${temple}: ${title}`,
    dates: `${toIcsUtc(start)}/${toIcsUtc(end)}`,
    ctz: 'Asia/Kolkata',
    details: [
      lead,
      quotaDetail(locale, quota.ruleId) ?? quota.detail,
      ...sourceLines(quota, locale),
      proseTemplate(locale, 'icsBookOnly', { url: quota.officialUrl }, `Book only on the official portal: ${quota.officialUrl}`),
      proseTemplate(locale, 'icsReminder', {}, 'Darshan Slot reminder. Verify the final notice on the official site.'),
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

export function downloadQuotaIcs(quota: UpcomingQuota, locale: Locale = 'en'): void {
  triggerIcsDownload(buildQuotaIcs(quota, new Date(), locale), icsFileName(quota))
}

export function downloadQuotaBundleIcs(quotas: UpcomingQuota[], slug = 'ttd-bundle', locale: Locale = 'en'): void {
  if (quotas.length === 0) return
  triggerIcsDownload(buildQuotaBundleIcs(quotas, new Date(), undefined, locale), bundleIcsFileName(quotas, slug))
}
