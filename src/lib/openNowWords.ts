import { hoursFor } from '../data/devotee'
import { countdownLabelsFor, intlTag, type I18nProps, type Locale } from '../i18n'
import type { Temple } from '../types'
import { openNow } from './hours'
import { formatCountdown, formatIstTime } from './ist'
import { dateFormat } from './dateFormat'

export type Glance = { line: string; cls: 'glance-open' | 'glance-closed' | 'glance-unknown'; icon: string; extra?: string; countdown?: string }

/** The words of the "open now" line and the next aarti, shared by the page and Read aloud. */
export function openNowWords(temple: Temple, now: Date, locale: Locale, t: I18nProps['t']): Glance {
  if (temple.domainUnconfirmed) return { line: t('checkerUnconfirmedTitle'), cls: 'glance-unknown', icon: '○' }
  const hours = hoursFor(temple.id)
  const domain = temple.officialDomain
  if (!hours) {
    return temple.seasonal
      ? { line: t('todaySeasonal', { domain }), cls: 'glance-unknown', icon: '🗓' }
      : { line: t('todayUnknown', { domain }), cls: 'glance-unknown', icon: '🕘' }
  }
  const tag = intlTag(locale)
  const info = openNow(hours, now)
  const time = (d: Date) => formatIstTime(d, tag)
  const s = info.status
  let glance: Glance
  if (s.kind === 'open') glance = { line: t('todayOpen', { time: time(s.until) }), cls: 'glance-open', icon: '●' }
  else if (s.kind === 'closed') {
    const line =
      s.day === 'today'
        ? t('todayClosedLater', { time: time(s.opens) })
        : s.day === 'tomorrow'
          ? t('todayClosedTomorrow', { time: time(s.opens) })
          : t('todayClosedOn', {
              time: time(s.opens),
              day: dateFormat(tag, { weekday: 'long', timeZone: 'Asia/Kolkata' }).format(s.opens),
            })
    glance = { line, cls: 'glance-closed', icon: '○' }
  } else if (s.kind === 'closed-unlisted') glance = { line: t('todayClosedUnlisted', { domain }), cls: 'glance-closed', icon: '○' }
  else if (s.kind === 'starts')
    glance = {
      line: s.started ? t('todayStartedAt', { time: time(s.at), domain }) : t('todayStartsAt', { time: time(s.at) }),
      cls: 'glance-unknown',
      icon: '🕘',
    }
  else if (s.kind === 'programme') glance = { line: t('todayProgramme'), cls: 'glance-unknown', icon: '🕘' }
  else
    glance = {
      line:
        s.reason === 'special-day'
          ? t('todaySpecialDay', { domain })
          : s.reason === 'not-listed'
            ? t('todayNotListed', { domain })
            : t('todayOutOfSeason', { domain }),
      cls: 'glance-unknown',
      icon: '🕘',
    }
  if (info.nowEvent?.end) glance.extra = t('todayNowEvent', { name: info.nowEvent.name, time: time(info.nowEvent.end) })
  else if (info.nextEvent) {
    glance.extra =
      info.nextEvent.day === 'today'
        ? t('todayNextEvent', { name: info.nextEvent.name, time: time(info.nextEvent.at) })
        : t('todayNextEventTomorrow', { name: info.nextEvent.name, time: time(info.nextEvent.at) })
    glance.countdown = formatCountdown(info.nextEvent.at.getTime() - now.getTime(), countdownLabelsFor(t))
  }
  return glance
}

