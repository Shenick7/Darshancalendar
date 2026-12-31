import type { Temple, UpcomingQuota } from '../types'
import { formatCountdown } from './ist'
import { templeUrl } from './site'
import { countdownAllowed } from './trust'
import { localizeForLabel, proseTemplate, quotaTitle, templeName, translate, type Locale } from '../i18n'

function nextLine(next: UpcomingQuota | undefined, now: Date, locale: Locale): string | null {
  if (!next) return null
  const when = countdownAllowed(next.sourceKind)
    ? formatCountdown(next.opensAt.getTime() - now.getTime())
    : proseTemplate(locale, 'shareNotConfirmed', {}, 'not yet confirmed by the trust')
  const verb = proseTemplate(locale, next.kind === 'daily-check' ? 'shareVerbCheck' : 'shareVerbExpected', {}, next.kind === 'daily-check' ? 'check' : 'expected')
  return proseTemplate(locale, 'shareNext', { title: quotaTitle(locale, next.ruleId) ?? next.title, label: localizeForLabel(locale, next.forLabel), verb, when: next.opensAtIstLabel, countdown: when }, `Next: ${next.title} for ${next.forLabel} (${verb} ${next.opensAtIstLabel} IST, ${when}).`)
}

/** WhatsApp text: the next expected opening, the official portal, and a link back to plan. */
export function shareText(temple: Temple, next?: UpcomingQuota, now: Date = new Date(), locale: Locale = 'en'): string {
  const short = templeName(locale, temple.id)?.short ?? temple.shortName
  if (temple.domainUnconfirmed) return short + ' · ' + templeUrl(temple.id)
  // Jain tirths have no darshan quota: share the guide and the tirth's official page instead.
  if (temple.tradition === 'jain') {
    return [
      translate(locale, 'jainShareTitle', { temple: short }),
      translate(locale, 'jainShareOfficial', { url: temple.officialUrl }),
      translate(locale, 'jainShareMore', { url: templeUrl(temple.id) }),
    ].join('\n')
  }
  return [
    proseTemplate(locale, 'shareTitle', { temple: short }, `${temple.shortName}: darshan quota dates`),
    nextLine(next, now, locale),
    proseTemplate(locale, 'shareBookOnly', { url: temple.officialUrl }, `Book only on the official site: ${temple.officialUrl}`),
    proseTemplate(locale, 'shareReminders', { url: templeUrl(temple.id) }, `Reminders and crowd days: ${templeUrl(temple.id)}`),
  ]
    .filter((line): line is string => Boolean(line))
    .join('\n')
}

/** X allows 280 characters, so keep it to the essentials. */
export function shortShareText(temple: Temple, next?: UpcomingQuota, locale: Locale = 'en'): string {
  const short = templeName(locale, temple.id)?.short ?? temple.shortName
  if (temple.domainUnconfirmed) return short + ' · ' + templeUrl(temple.id)
  if (temple.tradition === 'jain') return translate(locale, 'jainShareShort', { temple: short, domain: temple.officialDomain })
  const opening = next
    ? proseTemplate(locale, 'shareOpening', { title: quotaTitle(locale, next.ruleId) ?? next.title, label: localizeForLabel(locale, next.forLabel), when: next.opensAtIstLabel }, `${next.title} for ${next.forLabel} — expected ${next.opensAtIstLabel} IST.`)
    : proseTemplate(locale, 'shareFallback', {}, 'Official quota dates and crowd calendar.')
  return proseTemplate(locale, 'shareShort', { temple: short, opening, domain: temple.officialDomain }, `${temple.shortName}: ${opening} Book only on ${temple.officialDomain}.`)
}

export function whatsappShareUrl(temple: Temple, next?: UpcomingQuota, now: Date = new Date(), locale: Locale = 'en'): string {
  return `https://wa.me/?text=${encodeURIComponent(shareText(temple, next, now, locale))}`
}

export function xShareUrl(temple: Temple, next?: UpcomingQuota, locale: Locale = 'en'): string {
  const params = new URLSearchParams({ text: shortShareText(temple, next, locale), url: templeUrl(temple.id) })
  return `https://twitter.com/intent/tweet?${params.toString()}`
}

/** One line for a single opening, used with the share image. */
export function quotaShareText(quota: UpcomingQuota, locale: Locale = 'en'): string {
  const temple = templeName(locale, quota.templeId)?.short ?? quota.templeName
  const opening = proseTemplate(locale, 'shareOpening', { title: quotaTitle(locale, quota.ruleId) ?? quota.title, label: localizeForLabel(locale, quota.forLabel), when: quota.opensAtIstLabel }, `${quota.title} for ${quota.forLabel} — expected ${quota.opensAtIstLabel} IST.`)
  return proseTemplate(locale, 'shareShort', { temple, opening, domain: quota.officialDomain }, `${quota.templeName}: ${opening} Book only on ${quota.officialDomain}.`)
}
