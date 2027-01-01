import { describe, expect, it } from 'vitest'
import { en, type Dictionary } from '../src/i18n/en'
import { ta } from '../src/i18n/ta'
import { te } from '../src/i18n/te'
import { hi } from '../src/i18n/hi'
import { kn } from '../src/i18n/kn'
import { mr } from '../src/i18n/mr'
import { bn } from '../src/i18n/bn'
import { namesTa } from '../src/i18n/names-ta'
import { namesTe } from '../src/i18n/names-te'
import { namesHi } from '../src/i18n/names-hi'
import { namesKn } from '../src/i18n/names-kn'
import { namesMr } from '../src/i18n/names-mr'
import { namesBn } from '../src/i18n/names-bn'
import {
  loadLocale,
  localizeForLabel,
  localizeSource,
  makeTranslator,
  resolveLocale,
  type Locale,
  type LocaleNames,
} from '../src/i18n'
import { TEMPLES } from '../src/data/temples'
import { formatCountdown, istWallTimeToUtc } from '../src/lib/ist'

const LOCALES: Array<{ code: Locale; dict: Dictionary; names: LocaleNames; script: RegExp }> = [
  { code: 'ta', dict: ta, names: namesTa, script: /[\u0B80-\u0BFF]/ },
  { code: 'te', dict: te, names: namesTe, script: /[\u0C00-\u0C7F]/ },
  { code: 'hi', dict: hi, names: namesHi, script: /[\u0900-\u097F]/ },
  { code: 'kn', dict: kn, names: namesKn, script: /[\u0C80-\u0CFF]/ },
  { code: 'mr', dict: mr, names: namesMr, script: /[\u0900-\u097F]/ },
  { code: 'bn', dict: bn, names: namesBn, script: /[\u0980-\u09FF]/ },
]

/** Latin tokens allowed to remain: brand, acronyms, product names, domains. */
const LATIN_ALLOWLIST = [
  'DarshanSlot',
  'Darshan Slot',
  'IST',
  'TTD',
  'UPI',
  'WhatsApp',
  'SMS',
  'VIP',
  'OTP',
  'PIN',
  'Google Calendar',
  'Google',
  'iPhone',
  'Mac',
  'HTTPS',
  'https',
  'http',
  'Virtual-Q',
  'e-Dip',
  'SED',
  'SGPC',
  'HR&CE',
  'NDMA',
  'SACHET',
  'ID',
  'X',
  'Q',
]

function stripAllowlist(value: string): string {
  let text = value
    .replace(/\{[a-zA-Z]+\}/g, ' ')
    .replace(/https?:\/\/[^\s)]+/g, ' ')
    .replace(/[a-z0-9-]+\.[a-z]{2,}(\.[a-z]{2,})*/gi, ' ') // domains
    .replace(/\.ics/g, ' ')
  for (const token of LATIN_ALLOWLIST) text = text.split(token).join(' ')
  return text
}

function placeholders(value: string): string[] {
  return [...value.matchAll(/\{([a-zA-Z]+)\}/g)].map((m) => m[1]).sort()
}

function digits(value: string): string[] {
  return [...value.replace(/\{[a-zA-Z]+\}/g, '').matchAll(/\d+/g)].map((m) => m[0]).sort()
}

describe('i18n dictionaries — word-by-word QA checks', () => {
  const enKeys = Object.keys(en).sort()

  for (const { code, dict, script } of LOCALES) {
    describe(code, () => {
      it('has exactly the English keys', () => {
        expect(Object.keys(dict).sort()).toEqual(enKeys)
      })

      it('every string is translated, in native script, with no Latin leftovers', () => {
        for (const key of enKeys as Array<keyof typeof en>) {
          const value = dict[key]
          expect(value.trim(), `${code}.${key} empty`).not.toBe('')
          expect(value, `${code}.${key} identical to English`).not.toBe(en[key])
          expect(script.test(value), `${code}.${key} has no native script: ${value}`).toBe(true)
          const leftover = stripAllowlist(value).match(/[A-Za-z]{2,}/g)
          expect(leftover, `${code}.${key} Latin leftovers ${leftover} in: ${value}`).toBeNull()
        }
      })

      it('placeholders and numbers match English exactly', () => {
        for (const key of enKeys as Array<keyof typeof en>) {
          expect(placeholders(dict[key]), `${code}.${key} placeholders`).toEqual(
            placeholders(en[key]),
          )
          expect(digits(dict[key]), `${code}.${key} numbers`).toEqual(digits(en[key]))
        }
      })
    })
  }
})

describe('transliterated proper nouns', () => {
  const ruleIds = TEMPLES.flatMap((temple) => temple.quotas.map((rule) => rule.id))

  for (const { code, names, script } of LOCALES) {
    it(`${code}: all ${TEMPLES.length} temples and ${ruleIds.length} quota titles transliterated`, () => {
      for (const temple of TEMPLES) {
        const native = names.temples[temple.id]
        expect(native, `${code} missing temple ${temple.id}`).toBeDefined()
        for (const field of ['short', 'name', 'place', 'deity'] as const) {
          expect(script.test(native[field]), `${code}.${temple.id}.${field}: ${native[field]}`).toBe(true)
        }
      }
      for (const ruleId of ruleIds) {
        const title = names.quotaTitles[ruleId]
        expect(title, `${code} missing quota title ${ruleId}`).toBeDefined()
        expect(script.test(title), `${code}.${ruleId}: ${title}`).toBe(true)
      }
      // Home-visible quota details (TTD + Sabarimala) and the temples added for online booking are translated.
      for (const ruleId of ruleIds.filter((id) => /^(ttd|sabarimala|srisailam|omkareshwar|amarnath)-/.test(id))) {
        expect(names.quotaDetails[ruleId], `${code} missing detail ${ruleId}`).toBeDefined()
        expect(script.test(names.quotaDetails[ruleId])).toBe(true)
      }
    })
  }
})

describe('locale resolution order: stored > ?lang= > browser > English', () => {
  it('stored wins over url and browser', () => {
    expect(resolveLocale({ stored: 'hi', urlParam: 'ta', browserLangs: ['te-IN'] })).toBe('hi')
  })
  it('url wins over browser', () => {
    expect(resolveLocale({ stored: null, urlParam: 'bn', browserLangs: ['ta-IN'] })).toBe('bn')
  })
  it('browser language is used when supported', () => {
    expect(resolveLocale({ browserLangs: ['fr-FR', 'kn-IN'] })).toBe('kn')
  })
  it('falls back to English', () => {
    expect(resolveLocale({ stored: 'xx', urlParam: 'yy', browserLangs: ['fr'] })).toBe('en')
    expect(resolveLocale({})).toBe('en')
  })
})

describe('IST countdown values identical across locales', () => {
  it('same millisecond gap renders same numbers in every language', () => {
    const opensAt = istWallTimeToUtc(2027, 1, 24, 10, 0)
    const now = istWallTimeToUtc(2026, 12, 26, 0, 30)
    const ms = opensAt.getTime() - now.getTime()
    for (const { code } of LOCALES) {
      const t = makeTranslator(code)
      const text = formatCountdown(ms, {
        now: t('countdownNow'),
        sec: (n) => t('countdownSec', { n }),
        daysHours: (d, h) => t('countdownDaysHours', { d, h }),
        dayHours: (d, h) => t('countdownDayHours', { d, h }),
        hoursMin: (h, m) => t('countdownHoursMin', { h, m }),
        min: (m) => t('countdownMin', { m }),
      })
      expect(digits(text), code).toEqual(digits(formatCountdown(ms)))
    }
  })
})

describe('forLabel and source localization', () => {
  it('month-year labels localize with digits unchanged', () => {
    for (const { code, script } of LOCALES) {
      const label = localizeForLabel(code, 'April 2027')
      expect(label).toContain('2027')
      expect(script.test(label), `${code}: ${label}`).toBe(true)
      expect(localizeForLabel(code, '19–24 January 2027')).toContain('19–24')
      expect(localizeForLabel(code, '19–24 January 2027')).toContain('2027')
    }
  })
  it('known source templates localize; unknown pass through', async () => {
    await loadLocale('ta')
    await loadLocale('bn')
    expect(localizeSource('ta', en.sourceTtd)).toBe(ta.sourceTtd)
    expect(localizeSource('bn', en.sourceSabarimala)).toBe(bn.sourceSabarimala)
    expect(localizeSource('hi', 'some other source')).toBe('some other source')
  })
})
