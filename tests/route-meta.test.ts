import { describe, expect, it } from 'vitest'
import { en } from '../src/i18n/en'
import { ta } from '../src/i18n/ta'
import { te } from '../src/i18n/te'
import { hi } from '../src/i18n/hi'
import { kn } from '../src/i18n/kn'
import { mr } from '../src/i18n/mr'
import { bn } from '../src/i18n/bn'
import { applyRouteMeta, routeMetaKeys } from '../src/lib/routeMeta'

const dictionaries = { en, ta, te, hi, kn, mr, bn }

describe('route document title', () => {
  it('keeps the TTD alerts title and description on /ttd-alerts/ in every language', () => {
    for (const path of ['/ttd-alerts/', '/ttd-alerts']) {
      expect(routeMetaKeys(path)).toEqual({ title: 'ttdAlertsMetaTitle', description: 'ttdAlertsMetaDescription' })
    }
    expect(routeMetaKeys('/')).toEqual({ title: 'metaTitle', description: 'metaDescription' })
    expect(routeMetaKeys('/#/calendar')).toEqual({ title: 'metaTitle', description: 'metaDescription' })

    for (const [locale, dict] of Object.entries(dictionaries)) {
      expect(dict.ttdAlertsMetaTitle, locale).not.toBe(dict.metaTitle)
      expect(dict.ttdAlertsMetaDescription, locale).not.toBe(dict.metaDescription)
      expect(dict.ttdAlertsMetaTitle.length, locale).toBeGreaterThan(8)
    }
  })

  it('writes the alerts title into the document after hydration, not the homepage title', () => {
    const attrs = new Map<string, string>()
    const doc = {
      title: en.metaTitle,
      querySelector(selector: string) {
        return {
          setAttribute(_name: string, value: string) {
            attrs.set(selector, value)
          },
        }
      },
    }
    applyRouteMeta('/ttd-alerts/', (key) => en[key], doc as unknown as Document)
    expect(doc.title).toBe(en.ttdAlertsMetaTitle)
    expect(doc.title).not.toBe(en.metaTitle)
    expect(attrs.get('meta[name="description"]')).toBe(en.ttdAlertsMetaDescription)
    expect(attrs.get('meta[property="og:title"]')).toBe(en.ttdAlertsMetaTitle)
    expect(attrs.get('meta[property="og:description"]')).toBe(en.ttdAlertsMetaDescription)

    applyRouteMeta('/ttd-alerts/', (key) => te[key], doc as unknown as Document)
    expect(doc.title).toBe(te.ttdAlertsMetaTitle)
    expect(attrs.get('meta[name="description"]')).toBe(te.ttdAlertsMetaDescription)
  })
})
