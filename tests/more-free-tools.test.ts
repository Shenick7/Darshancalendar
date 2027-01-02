import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { DATA_LAST_REVIEWED_LABEL, TEMPLES } from '../src/data/temples'
import { FESTIVALS, FESTIVALS_AWAITING, FESTIVAL_SOURCES, FESTIVALS_REVIEWED_ON } from '../src/data/festivals'
import { festivalGoogleUrl } from '../src/lib/festivalIcs'
import { SITE_URL } from '../src/lib/site'
import { en } from '../src/i18n/en'
// @ts-expect-error plain-JS build script, no type declarations
import { DISCLAIMER, renderCreditsPage, renderFestivalsPage, renderSitemap, renderTemplePage, renderTemplesIndex } from '../scripts/prerender.mjs'
// @ts-expect-error Build-time module
import { MORE_FREE_TOOLS } from '../scripts/more-free-tools.mjs'
// @ts-expect-error Build-time module
import { trustCentre } from '../scripts/trust-centre.mjs'
import { GUIDES } from '../src/data/guides'

const OTHER_TOOLS = [
  'https://www.sjtravel.in/trip-quote',
  'https://aikitstart.com/tool-finder',
  'https://raahvue.pages.dev/share',
  'https://getsunseat.pages.dev/golden-hour',
  'https://bharatbuild-site.pages.dev/near-me',
  'https://shieldindia.pages.dev/scam-checker/',
  'https://preppal-ugcnet.pages.dev/exam-mode/',
]

function expectCrossLinks(html: string) {
  expect(html).toContain('<details class="more-free-tools">')
  expect(html).toContain('<summary>More free tools from us</summary>')
  expect(html).toContain('<nav aria-label="More free tools from us">')
  for (const href of OTHER_TOOLS) expect(html).toContain(`<a href="${href}">`)
  expect(html).not.toContain('https://darshanslot.pages.dev/ttd-alerts/')
  expect(html).not.toContain('nofollow')
  expect(html).not.toMatch(/more-free-tools[\s\S]*utm_/)
}

describe('More free tools from us', () => {
  it('sits in the homepage shell after #shell-footer, outside #root', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
    const rootAt = html.indexOf('<div id="root"></div>')
    const footerAt = html.indexOf('<div id="shell-footer"></div>')
    const blockAt = html.indexOf('<details class="more-free-tools">')
    expect(rootAt).toBeGreaterThan(-1)
    expect(footerAt).toBeGreaterThan(rootAt)
    expect(blockAt).toBeGreaterThan(footerAt)
    expect(html.slice(footerAt, blockAt)).toContain('</div>')
    expectCrossLinks(html)
    expect(html).toContain('Independent and free. We do not sell tickets.')
    expect(html).toContain('google-site-verification" content="C8j1IMQNul5LTM-EijtcLEOZbebk_mgaPHedAntpj6Y"')
    expect(html).toContain('google-site-verification" content="SzFfE4HTutb4m8DavqUH1b9DY9-WirBRvpdgAMt0JDQ"')
    expect(html).toContain('<link rel="canonical" href="__SITE_URL__/" />')
  })

  it('is the same block on generated temple, index, festival, credits and trust pages', () => {
    const temple = renderTemplePage(TEMPLES[0], TEMPLES, { lastReviewedLabel: DATA_LAST_REVIEWED_LABEL })
    const index = renderTemplesIndex(TEMPLES, { lastReviewedLabel: DATA_LAST_REVIEWED_LABEL })
    const festivals = renderFestivalsPage({
      festivals: FESTIVALS,
      awaiting: FESTIVALS_AWAITING,
      sources: FESTIVAL_SOURCES,
      temples: TEMPLES,
      reviewedOn: FESTIVALS_REVIEWED_ON,
      googleUrl: festivalGoogleUrl,
      locale: 'en',
      dict: en,
    })
    const credits = renderCreditsPage(TEMPLES, { photosFor: () => [], chantFor: () => null, checkedOn: '1 Jan 2027' })
    const trust = trustCentre({
      temples: TEMPLES,
      guides: GUIDES,
      now: new Date('2027-01-02T00:00:00Z'),
      head: '<html><head></head>',
      escapeHtml: (value: string) => value,
      checkedLabel: (value: string) => value,
    })
    for (const html of [temple, index, festivals, credits, trust]) {
      expect(html).toContain(MORE_FREE_TOOLS)
      expectCrossLinks(html)
    }
    expect(temple).toContain(DISCLAIMER)
    expect(index).toContain(DISCLAIMER)
    expect(festivals).toContain(en.heroDisclaimer)
    expect(temple).toContain('not a government or temple-trust platform')
    expect(credits).toContain('Darshan Slot is not affiliated with any temple')
  })

  it('keeps the 332-URL sitemap', () => {
    const xml = renderSitemap(TEMPLES)
    expect(xml.match(/<loc>/g)).toHaveLength(332)
    expect(xml).toContain(`${SITE_URL}/`)
    expect(xml).toContain(`${SITE_URL}/ttd-alerts/`)
  })
})
