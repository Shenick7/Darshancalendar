import { templeProse, type Locale, type Translator } from '../i18n'
import type { Temple } from '../types'
import { openNowWords } from './openNowWords'
import type { ReadPart } from './readAloud'

type ProseField = 'summary' | 'darshanTimings' | 'nearestRail' | 'nearestAirport'

/**
 * The overview in the chosen language, for Read aloud. A line with no translation yet is
 * skipped outside English, so a Tamil voice is never asked to read an English paragraph.
 */
export function overviewReadParts(
  temple: Temple,
  native: { name: string; place: string },
  now: Date,
  locale: Locale,
  t: Translator,
): ReadPart[] {
  const prose = (field: ProseField): string | null => {
    const text = templeProse(locale, temple, field)
    if (!text) return null
    if (locale !== 'en' && text === temple[field]) return null
    return text
  }
  const glance = openNowWords(temple, now, locale, t)
  const parts: Array<ReadPart | null> = [
    { label: native.name, text: `${native.name}. ${native.place}.` },
    prose('summary') ? { label: native.name, text: prose('summary')! } : null,
    { label: t('todayListTitle'), text: [glance.line, glance.extra].filter(Boolean).join('. ') },
    prose('darshanTimings') ? { label: t('darshanTimings'), text: `${t('darshanTimings')}. ${prose('darshanTimings')}` } : null,
    prose('nearestRail') ? { label: t('nearestTrain'), text: `${t('nearestTrain')}. ${prose('nearestRail')}` } : null,
    prose('nearestAirport') ? { label: t('nearestAirport'), text: `${t('nearestAirport')}. ${prose('nearestAirport')}` } : null,
  ]
  return parts.filter((p): p is ReadPart => Boolean(p))
}
