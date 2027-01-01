import { en, type DictKey, type Dictionary } from './en'
import { TEMPLES } from '../data/temples'
import { dateFormat } from '../lib/dateFormat'

export type Locale = 'en' | 'ta' | 'te' | 'hi' | 'kn' | 'mr' | 'bn'

export const LOCALES: Array<{ code: Locale; label: string; intl: string }> = [
  { code: 'en', label: 'English', intl: 'en-IN' },
  { code: 'ta', label: 'தமிழ்', intl: 'ta-IN' },
  { code: 'te', label: 'తెలుగు', intl: 'te-IN' },
  { code: 'hi', label: 'हिन्दी', intl: 'hi-IN' },
  { code: 'kn', label: 'ಕನ್ನಡ', intl: 'kn-IN' },
  { code: 'mr', label: 'मराठी', intl: 'mr-IN' },
  { code: 'bn', label: 'বাংলা', intl: 'bn-IN' },
]

export const LANG_STORAGE_KEY = 'darshan-lang'

const DICTIONARIES: Partial<Record<Locale, Dictionary>> = { en }

/** Lazily load a locale's dictionary + transliterated names (code-split). */
export async function loadLocale(locale: Locale): Promise<void> {
  if (locale === 'en' || DICTIONARIES[locale]) return
  const [dictModule, namesModule, proseModule] = await Promise.all([
    import(`./${locale}.ts`),
    import(`./names-${locale}.ts`),
    import(`./prose-${locale}.ts`),
  ])
  DICTIONARIES[locale] = dictModule[locale] as Dictionary
  NAMES[locale] = namesModule[
    `names${locale[0].toUpperCase()}${locale.slice(1)}`
  ] as LocaleNames
  PROSE[locale] = proseModule[
    `prose${locale[0].toUpperCase()}${locale.slice(1)}`
  ] as LocaleProse
}

export function isLocale(value: string | null | undefined): value is Locale {
  return value === 'en' || value === 'ta' || value === 'te' || value === 'hi' || value === 'kn' || value === 'mr' || value === 'bn'
}

/**
 * Resolution order (Shenick spec): stored choice > ?lang= deep link >
 * browser language > English.
 */
export function resolveLocale(input: {
  stored?: string | null
  urlParam?: string | null
  browserLangs?: readonly string[]
}): Locale {
  if (isLocale(input.stored)) return input.stored
  if (isLocale(input.urlParam)) return input.urlParam
  for (const lang of input.browserLangs ?? []) {
    const base = lang.toLowerCase().split('-')[0]
    if (isLocale(base)) return base
  }
  return 'en'
}

export function intlTag(locale: Locale): string {
  return LOCALES.find((item) => item.code === locale)?.intl ?? 'en-IN'
}

/** Translate with {placeholder} substitution. Missing keys fall back to English. */
export function translate(
  locale: Locale,
  key: DictKey,
  vars?: Record<string, string | number>,
): string {
  let text = DICTIONARIES[locale]?.[key] ?? en[key]
  // Temple counts come from the dataset, so adding a temple never leaves a stale number.
  if (!vars || !('count' in vars)) text = text.split('{count}').join(String(TEMPLES.length))
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.split(`{${name}}`).join(String(value))
    }
  }
  return text
}

export type Translator = (key: DictKey, vars?: Record<string, string | number>) => string

export function makeTranslator(locale: Locale): Translator {
  return (key, vars) => translate(locale, key, vars)
}

/* ------------------------------------------------------------------ */
/* Proper-noun transliteration (native script primary; the English    */
/* original is kept in the UI where matching the official portal      */
/* name matters).                                                     */
/* ------------------------------------------------------------------ */

export interface TempleName {
  short: string
  name: string
  place: string
  deity: string
}

export interface LocaleNames {
  temples: Record<string, TempleName>
  quotaTitles: Record<string, string>
  /** Translated detail lines for home-visible (TTD + Sabarimala) quotas. */
  quotaDetails: Record<string, string>
  /** Cadence forLabel strings from the dataset, keyed by English text. */
  forLabels: Record<string, string>
}

const NAMES: Partial<Record<Locale, LocaleNames>> = {}

export function templeName(locale: Locale, templeId: string): TempleName | undefined {
  return NAMES[locale]?.temples[templeId]
}

export function quotaTitle(locale: Locale, ruleId: string): string | undefined {
  return NAMES[locale]?.quotaTitles[ruleId]
}

export function quotaDetail(locale: Locale, ruleId: string): string | undefined {
  return NAMES[locale]?.quotaDetails[ruleId]
}

const EN_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const EN_MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function localizedMonthYear(locale: Locale, year: number, month: number): string {
  return dateFormat(intlTag(locale), {
    timeZone: 'Asia/Kolkata',
    month: 'long',
    year: 'numeric',
    numberingSystem: 'latn',
  }).format(new Date(Date.UTC(year, month - 1, 15, 6, 0)))
}

/**
 * A calendar date (YYYY-MM-DD) in the reader's language, digits kept Latin:
 * "27 Dec 2026" in English, "27 டிசம்பர், 2026" in Tamil, and so on.
 */
export function localizedDate(locale: Locale, iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return iso
  if (locale === 'en') return `${d} ${EN_MONTHS_SHORT[m - 1]} ${y}`
  return dateFormat(intlTag(locale), {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    numberingSystem: 'latn',
  }).format(new Date(Date.UTC(y, m - 1, d)))
}

function localizedMonthShort(locale: Locale, month: number): string {
  return dateFormat(intlTag(locale), {
    timeZone: 'UTC',
    month: 'short',
    numberingSystem: 'latn',
  }).format(new Date(Date.UTC(2027, month - 1, 15)))
}

/**
 * Localize a dataset forLabel such as "April 2027", "5 May 2027",
 * "19–24 January 2027", "30 Dec – 14 Jan darshan" or a cadence label
 * ("same-day Tatkal"). Unknown labels pass through unchanged.
 */
export function localizeForLabel(locale: Locale, label: string): string {
  if (locale === 'en') return label
  const mapped = NAMES[locale]?.forLabels[label]
  if (mapped) return mapped

  const monthYear = label.match(/^([A-Za-z]+) (\d{4})$/)
  if (monthYear) {
    const month = EN_MONTHS.indexOf(monthYear[1]) + 1
    if (month > 0) return localizedMonthYear(locale, Number(monthYear[2]), month)
  }
  const dayMonthYear = label.match(/^(\d{1,2}) ([A-Za-z]+) (\d{4})$/)
  if (dayMonthYear) {
    const month = EN_MONTHS.indexOf(dayMonthYear[2]) + 1
    if (month > 0) {
      return `${dayMonthYear[1]} ${localizedMonthYear(locale, Number(dayMonthYear[3]), month)}`
    }
  }
  const range = label.match(/^(\d{1,2})–(\d{1,2}) ([A-Za-z]+) (\d{4})$/)
  if (range) {
    const month = EN_MONTHS.indexOf(range[3]) + 1
    if (month > 0) {
      return `${range[1]}–${range[2]} ${localizedMonthYear(locale, Number(range[4]), month)}`
    }
  }
  const darshanRange = label.match(/^(\d{1,2}) ([A-Za-z]{3}) – (\d{1,2}) ([A-Za-z]{3}) darshan$/)
  if (darshanRange) {
    const m1 = EN_MONTHS_SHORT.indexOf(darshanRange[2]) + 1
    const m2 = EN_MONTHS_SHORT.indexOf(darshanRange[4]) + 1
    if (m1 > 0 && m2 > 0) {
      const darshan = NAMES[locale]?.forLabels['darshan'] ?? 'darshan'
      return `${darshanRange[1]} ${localizedMonthShort(locale, m1)} – ${darshanRange[3]} ${localizedMonthShort(locale, m2)} ${darshan}`
    }
  }
  return label
}

/** Localize a dataset source string when it matches a known template. */
export function localizeSource(locale: Locale, source: string): string {
  if (locale === 'en') return source
  if (source === en.sourceTtd) return translate(locale, 'sourceTtd')
  if (source === en.sourceSabarimala) return translate(locale, 'sourceSabarimala')
  return source
}

export { en }
export type { DictKey, Dictionary }

export interface I18nProps {
  locale: Locale
  t: Translator
}

export type TrustKindKey = 'confirmed' | 'expected' | 'reported' | 'awaiting'

export function trustLabel(t: Translator, kind: TrustKindKey): string {
  return t(
    kind === 'confirmed'
      ? 'trustConfirmed'
      : kind === 'reported'
        ? 'trustReported'
        : kind === 'awaiting'
          ? 'trustAwaiting'
          : 'trustExpected',
  )
}

export function trustExplain(t: Translator, kind: TrustKindKey): string {
  return t(
    kind === 'confirmed'
      ? 'trustConfirmedExplain'
      : kind === 'reported'
        ? 'trustReportedExplain'
        : kind === 'awaiting'
          ? 'trustAwaitingExplain'
          : 'trustExpectedExplain',
  )
}

export function crowdLabelText(t: Translator, level: string): string {
  return t(
    level === 'calm'
      ? 'crowdCalm'
      : level === 'moderate'
        ? 'crowdModerate'
        : level === 'high'
          ? 'crowdHigh'
          : level === 'extreme'
            ? 'crowdExtreme'
            : 'crowdClosed',
  )
}

/** Native-script temple name (transliterated); English kept for portal matching. */
export function displayTempleName(
  locale: Locale,
  temple: { id: string; shortName: string; name: string; city: string; state: string; deity: string },
) {
  const native = templeName(locale, temple.id)
  return {
    short: native?.short ?? temple.shortName,
    name: native?.name ?? temple.name,
    place: native?.place ?? `${temple.city}, ${temple.state}`,
    deity: native?.deity ?? temple.deity,
  }
}

export function countdownLabelsFor(t: Translator) {
  return {
    now: t('countdownNow'),
    sec: (n: number) => t('countdownSec', { n }),
    daysHours: (d: number, h: number) => t('countdownDaysHours', { d, h }),
    dayHours: (d: number, h: number) => t('countdownDayHours', { d, h }),
    hoursMin: (h: number, m: number) => t('countdownHoursMin', { h, m }),
    min: (m: number) => t('countdownMin', { m }),
  }
}

/* ------------------------------------------------------------------ */
/* Temple prose overlay (lazy-loaded per language, prose-<locale>.ts) */
/* ------------------------------------------------------------------ */

export interface TempleProse {
  officialNote: string
  summary: string
  dressCode: string
  idProof: string
  lockerRules: string
  darshanTimings: string
  nearestRail: string
  nearestAirport: string
  freeDarshan: string
  bookingNotes: string
  crowdNotes: string
  checklist: string[]
}

export interface LocaleProse {
  temples: Record<string, TempleProse>
  /** Quota source lines, keyed by exact English text. */
  quotaSources: Record<string, string>
  /** Peak-festival window names, keyed by exact English text. */
  festivalNames: Record<string, string>
  /** Ekadashi/Purnima/festival/Sankashti names, keyed by exact English text. */
  calendarNames: Record<string, string>
  /** Crowd reason lines, keyed by exact English text. */
  crowdReasons: Record<string, string>
  /** Share / ICS / calendar templates with {placeholders}. */
  templates: Record<string, string>
}


const PROSE: Partial<Record<Locale, LocaleProse>> = {}

/** Localized temple prose field, falling back to the English dataset value. */
export function templeProse<T extends { id: string }>(
  locale: Locale,
  temple: T,
  field: keyof Omit<TempleProse, 'checklist'>,
): string {
  return (
    PROSE[locale]?.temples[temple.id]?.[field] ??
    String((temple as Record<string, unknown>)[field] ?? '')
  )
}

export function templeChecklist(
  locale: Locale,
  temple: { id: string; checklist: string[] },
): string[] {
  return PROSE[locale]?.temples[temple.id]?.checklist ?? temple.checklist
}

/** Crowd reason / festival / calendar name, keyed by exact English text. */
export function localizeReason(locale: Locale, reason: string): string {
  if (locale === 'en') return reason
  const prose = PROSE[locale]
  return (
    prose?.crowdReasons[reason] ??
    prose?.festivalNames[reason] ??
    prose?.calendarNames[reason] ??
    reason
  )
}

export function localizeReasons(locale: Locale, reasons: string[]): string[] {
  return reasons.map((reason) => localizeReason(locale, reason))
}

/** Share/ICS template with {placeholder} substitution; English template fallback. */
export function proseTemplate(
  locale: Locale,
  key: string,
  vars: Record<string, string | number>,
  english: string,
): string {
  let text = PROSE[locale]?.templates[key] ?? english
  for (const [name, value] of Object.entries(vars)) {
    text = text.split(`{${name}}`).join(String(value))
  }
  return text
}

/** Register transliterated names directly (build-time feed generation). */
export function registerNames(locale: Locale, names: LocaleNames): void {
  NAMES[locale] = names
}

/** Register a prose overlay directly (build-time feed generation). */
export function registerProse(locale: Locale, prose: LocaleProse): void {
  PROSE[locale] = prose
}

export function proseFor(locale: Locale): LocaleProse | undefined {
  return PROSE[locale]
}
