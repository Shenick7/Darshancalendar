import { describe, expect, it } from 'vitest'
import { TEMPLES } from '../src/data/temples'
import { verifyPortalInput } from '../src/lib/verifyDomain'

describe('Fake Site Checker domain verifier', () => {
  it('verifies exact official domains with https, www, bare domain, paths and query strings', () => {
    const r1 = verifyPortalInput('https://ttdevasthanams.ap.gov.in/home?lang=en', TEMPLES)
    expect(r1.status).toBe('verified')
    expect(r1.temple?.id).toBe('tirumala')
    expect(r1.isInsecureHttp).toBe(false)

    const r2 = verifyPortalInput('www.shreejagannatha.in', TEMPLES)
    expect(r2.status).toBe('verified')
    expect(r2.temple?.id).toBe('jagannath')

    const r3 = verifyPortalInput('online.sai.org.in/booking', TEMPLES)
    expect(r3.status).toBe('verified')
    expect(r3.temple?.id).toBe('shirdi')
  })

  it('flags insecure http:// on an otherwise official domain', () => {
    const r = verifyPortalInput('http://ttdevasthanams.ap.gov.in', TEMPLES)
    expect(r.status).toBe('verified')
    expect(r.isInsecureHttp).toBe(true)
  })

  it('flags subdomain spoofs and copies of an official address as lookalikes', () => {
    const spoof1 = verifyPortalInput('https://ttdevasthanams.ap.gov.in.scam.com/darshan', TEMPLES)
    expect(spoof1.status).toBe('lookalike')
    expect(spoof1.normalizedHost).toBe('ttdevasthanams.ap.gov.in.scam.com')
    expect(spoof1.temple?.id).toBe('tirumala')

    const spoof2 = verifyPortalInput('https://fake-ttdevasthanams.ap.gov.in', TEMPLES)
    expect(spoof2.status).toBe('lookalike')

    const spoof3 = verifyPortalInput('sabarimalaonline-booking.in', TEMPLES)
    expect(spoof3.status).toBe('lookalike')
    expect(spoof3.temple?.id).toBe('sabarimala')
  })

  it('accepts the other official addresses a trust runs', () => {
    for (const host of ['https://tirumala.org/faq.aspx', 'www.tirumala.org', 'news.tirumala.org', 'tirupatibalaji.ap.gov.in']) {
      const res = verifyPortalInput(host, TEMPLES)
      expect(res.status, host).toBe('verified')
      expect(res.temple?.id).toBe('tirumala')
    }
    expect(verifyPortalInput('https://sai.org.in/en/faq', TEMPLES).temple?.id).toBe('shirdi')
  })

  it('does not call an unconfirmed listed site official', () => {
    const res = verifyPortalInput('shrishyammandir.com', TEMPLES)
    expect(res.status).toBe('unconfirmed')
    expect(res.temple?.id).toBe('khatu-shyam')
  })

  it('treats unknown sites as not listed rather than proven scams', () => {
    const broker = verifyPortalInput('tirupati-vip-darshan-booking.in', TEMPLES)
    expect(broker.status).toBe('unverified')
    expect(broker.suggestions.some((t) => t.id === 'tirumala')).toBe(true)
  })

  it('extracts a URL from a pasted WhatsApp message', () => {
    const msg = 'Book Tirupati VIP darshan fast at https://ttdevasthanams.ap.gov.in/home today'
    const res = verifyPortalInput(msg, TEMPLES)
    expect(res.status).toBe('verified')
    expect(res.temple?.id).toBe('tirumala')
  })

  it('handles empty and invalid inputs gracefully', () => {
    expect(verifyPortalInput('   ', TEMPLES).status).toBe('empty')
    expect(verifyPortalInput('not a domain', TEMPLES).status).toBe('invalid')
  })

  it('ignores URL words like com and gov so a copied address still suggests the right temple', () => {
    const res = verifyPortalInput('https://evil.com/?x=ttdevasthanams.ap.gov.in', TEMPLES)
    expect(res.status).toBe('unverified')
    expect(res.suggestions.some((temple) => temple.id === 'tirumala')).toBe(true)
    expect(res.suggestions.some((temple) => temple.id === 'khatu-shyam')).toBe(false)
  })
})
