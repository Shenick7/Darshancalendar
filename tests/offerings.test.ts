import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { OFFERINGS, offeringLinks, offeringsFor } from '../src/data/offerings'
import { TEMPLES, getTemple } from '../src/data/temples'
import { officialHostsFor, verifyPortalInput } from '../src/lib/verifyDomain'
import { en } from '../src/i18n/en'

const LOCALES = ['hi', 'ta', 'te', 'kn', 'mr', 'bn'] as const

describe('donate and prasad links are official only', () => {
  it('has an entry for every temple, and no entry for a temple we do not list', () => {
    expect(Object.keys(OFFERINGS).sort()).toEqual(TEMPLES.map((temple) => temple.id).sort())
  })

  it('every link is https and sits on the temple’s own listed address', () => {
    for (const [id, entry] of Object.entries(OFFERINGS)) {
      const temple = getTemple(id)!
      const own = officialHostsFor(temple)
      for (const link of offeringLinks(entry)) {
        const url = new URL(link)
        expect(url.protocol, `${id}: ${link}`).toBe('https:')
        const host = url.hostname.replace(/^www\./, '')
        expect(own.some((domain) => host === domain || host.endsWith(`.${domain}`)), `${id}: ${host}`).toBe(true)
      }
    }
  })

  it('the fake-site checker passes every donation and prasad page we link', () => {
    for (const [id, entry] of Object.entries(OFFERINGS)) {
      for (const link of offeringLinks(entry)) {
        const host = new URL(link).hostname.replace(/^www\./, '')
        const listed = officialHostsFor(getTemple(id)!).includes(host)
        // Exact listed addresses must verify; sub-addresses (like legacy.) are covered by the test above.
        if (listed) expect(verifyPortalInput(link, TEMPLES).status, `${id}: ${link}`).toBe('verified')
      }
    }
  })

  it('never stores a UPI ID, phone number, bank or IFSC number', () => {
    const source = readFileSync(new URL('../src/data/offerings.ts', import.meta.url), 'utf8')
    expect(source).not.toMatch(/[a-z0-9.\-_]{2,}@(ok|ybl|upi|paytm|ibl|axl|sbi|icici|hdfc)/i)
    expect(source).not.toMatch(/\b[A-Z]{4}0[A-Z0-9]{6}\b/) // IFSC
    expect(source).not.toMatch(/\b\d{9,18}\b/) // account or phone numbers
    expect(source).not.toMatch(/upi:\/\//i)
  })

  it('links no donation page for a site we could not confirm belongs to the trust', () => {
    for (const temple of TEMPLES.filter((item) => item.domainUnconfirmed)) {
      expect(offeringsFor(temple.id).donation.status).toBe('not-confirmed')
      expect(offeringsFor(temple.id).prasad.status).toBe('not-found')
    }
    // bihariji.org pays a separate trust, not the temple's committee.
    expect(offeringsFor('banke-bihari').donation.status).toBe('not-confirmed')
  })

  it('falls back to "not confirmed" for a temple with no entry (for example new sections)', () => {
    expect(offeringsFor('not-a-temple')).toEqual({ donation: { status: 'not-confirmed' }, prasad: { status: 'not-found' } })
  })
})

describe('donate and prasad wording', () => {
  it('every language has every line, with the same placeholders', async () => {
    const keys = Object.keys(en).filter((key) => key.startsWith('gv')) as Array<keyof typeof en>
    expect(keys.length).toBeGreaterThan(30)
    for (const locale of LOCALES) {
      const dict = (await import(`../src/i18n/${locale}.ts`))[locale] as Record<string, string>
      for (const key of keys) {
        expect(dict[key], `${locale}.${key}`).toBeTruthy()
        const want = (en[key].match(/\{\w+\}/g) ?? []).sort()
        const got = (dict[key].match(/\{\w+\}/g) ?? []).sort()
        expect(got, `${locale}.${key}`).toEqual(want)
      }
    }
  })

  it('the warning covers UPI, VIP darshan sellers and OTPs', () => {
    const all = [en.gvSafe1, en.gvSafe2, en.gvSafe3, en.gvSafe4, en.gvSafe5].join(' ')
    expect(all).toMatch(/UPI/)
    expect(all).toMatch(/QR/)
    expect(all).toMatch(/VIP darshan/)
    expect(all).toMatch(/OTP/)
    expect(en.gvChecked).toMatch(/not the trust/)
  })
})
