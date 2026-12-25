import type { Temple, UpcomingQuota } from '../types'
import { formatCountdown } from './ist'
import { templeUrl } from './site'

function nextLine(next: UpcomingQuota | undefined, now: Date): string | null {
  if (!next) return null
  const when = formatCountdown(next.opensAt.getTime() - now.getTime())
  const verb = next.kind === 'daily-check' ? 'check' : 'expected'
  return `Next: ${next.title} for ${next.forLabel} (${verb} ${next.opensAtIstLabel} IST, ${when}).`
}

/** WhatsApp text: the next expected opening, the official portal, and a link back to plan. */
export function shareText(temple: Temple, next?: UpcomingQuota, now: Date = new Date()): string {
  return [
    `${temple.shortName}: darshan quota dates`,
    nextLine(next, now),
    `Book only on the official site: ${temple.officialUrl}`,
    `Dress code: ${temple.dressCode}`,
    `Plan your visit and set a reminder: ${templeUrl(temple.id)}`,
  ]
    .filter((line): line is string => Boolean(line))
    .join('\n')
}

/** X allows 280 characters, so keep it to the essentials. */
export function shortShareText(temple: Temple, next?: UpcomingQuota): string {
  const opening = next
    ? `${next.title} for ${next.forLabel} — expected ${next.opensAtIstLabel} IST.`
    : 'Official quota dates and crowd calendar.'
  return `${temple.shortName}: ${opening} Book only on ${temple.officialDomain}.`
}

export function whatsappShareUrl(temple: Temple, next?: UpcomingQuota, now: Date = new Date()): string {
  return `https://wa.me/?text=${encodeURIComponent(shareText(temple, next, now))}`
}

export function xShareUrl(temple: Temple, next?: UpcomingQuota): string {
  const params = new URLSearchParams({ text: shortShareText(temple, next), url: templeUrl(temple.id) })
  return `https://twitter.com/intent/tweet?${params.toString()}`
}

/** One line for a single opening, used with the share image. */
export function quotaShareText(quota: UpcomingQuota): string {
  return `${quota.templeName}: ${quota.title} for ${quota.forLabel} — expected ${quota.opensAtIstLabel} IST. Book only on ${quota.officialDomain}.`
}
