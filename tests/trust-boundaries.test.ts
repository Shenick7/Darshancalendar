import { expect, it } from 'vitest'
import { TEMPLES } from '../src/data/temples'
import { GUIDES } from '../src/data/guides'
import { TEMPLE_SOURCES } from '../src/data/sources'
import { STAY_DRESS, stayDressSources } from '../src/data/stays'
import { shareText, shortShareText } from '../src/lib/share'
import { verifyPortalInput } from '../src/lib/verifyDomain'
// @ts-expect-error plain ESM build script
import { renderTemplePage } from '../scripts/prerender.mjs'

const uncertain = TEMPLES.filter(t => t.domainUnconfirmed)
const host = (url: string) => new URL(url).hostname.replace(/^www\./, '')
const blocked = new Set(uncertain.map(t => host(t.officialUrl)))

it('does not endorse a site under review as a source elsewhere', () => {
  const refs = [
    ...Object.values(TEMPLE_SOURCES).flat(),
    ...GUIDES.flatMap(g => g.sections.flatMap(s => s.sources)),
    ...STAY_DRESS.flatMap(stayDressSources),
  ]
  for (const ref of refs) expect(blocked.has(host(ref.url)), ref.url).toBe(false)
  for (const entry of STAY_DRESS) {
    for (const stay of entry.stays) if (stay.bookUrl) expect(blocked.has(host(stay.bookUrl))).toBe(false)
  }
})

it.each(uncertain)('keeps unconfirmed links out of $id metadata and shares', temple => {
  const html = renderTemplePage(temple, TEMPLES, { lastReviewedLabel: '31 Dec 2026' })
  expect(html).not.toContain(temple.officialUrl)
  expect(html).not.toContain('Official Booking')
  expect(html).not.toContain('Book only on the official portal above')
  expect(shareText(temple)).not.toContain(temple.officialDomain)
  expect(shortShareText(temple)).not.toContain(temple.officialDomain)
  expect(verifyPortalInput(temple.officialUrl, TEMPLES).status).toBe('unconfirmed')
})

it('does not suggest unrelated district sites based on nic alone', () => {
  const result = verifyPortalInput('https://ayodhya.nic.in/anything', TEMPLES)
  expect(result.suggestions.map(t => t.id)).toEqual(['ayodhya'])
})
