import { describe, expect, it } from 'vitest'
import { FAMILY_SHEETS } from '../src/data/family/index'
import { FAMILY_TOPICS, FAMILY_TOPIC_KEYS, publishedTopicCount } from '../src/data/family/types'
import { TEMPLES } from '../src/data/temples'
import { en } from '../src/i18n/en'
import { hi } from '../src/i18n/hi'
import { renderFamilySheet, renderTemplePage, FAMILY_TOPIC_TITLES } from '../scripts/prerender.mjs'

/** News sites, broadcasters and other non-official hosts that must never back a family-sheet line. */
const NOT_OFFICIAL = /(thehansindia|deccanchronicle|deccanherald|telanganatoday|timesofindia|indiatimes|hindustantimes|indianexpress|thehindu|tribuneindia|thestatesman|ddnews|ddindia|newsonair|uniindia|ptinews|aninews|devdiscourse|amarujala|lokmat|etvbharat|freepressjournal|dailypioneer|business-standard|theprint|indiatvnews|kashmirvision|northlines|bhaskar|jagran|livemint|ndtv|news18|zeenews|wikipedia|blogspot|wordpress|medium|tripadvisor|makemytrip|holidify|thrillophilia|youtube)\./i

describe('family visit sheets', () => {
  it('exist for every temple (Jain tirths come in a later change), once each', () => {
    const ids = FAMILY_SHEETS.map((s) => s.templeId)
    expect(new Set(ids).size).toBe(ids.length)
    const temples = TEMPLES.filter((t) => t.tradition !== 'jain').map((t) => t.id)
    expect([...ids].sort()).toEqual(temples.sort())
  })

  it('leave a page without a sheet unchanged', () => {
    expect(renderFamilySheet(undefined, TEMPLES[0], {})).toBe('')
  })

  it('carry all eight topics, in a known order, and nothing else', () => {
    expect(FAMILY_TOPICS).toEqual(['seniors', 'mobility', 'children', 'food', 'medical', 'cloakroom', 'footwear', 'water'])
    expect(Object.keys(FAMILY_TOPIC_TITLES)).toEqual([...FAMILY_TOPICS])
    for (const s of FAMILY_SHEETS) {
      expect(Object.keys(s.topics).sort(), s.templeId).toEqual([...FAMILY_TOPICS].sort())
      expect(s.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
  })

  it('rest only on official temple or government pages, every source used', () => {
    for (const s of FAMILY_SHEETS) {
      for (const src of s.sources) {
        expect(['temple', 'government'], `${s.templeId} ${src.url}`).toContain(src.kind)
        expect(src.url).toMatch(/^https:\/\/[^\s]+$/)
        expect(src.url, s.templeId).not.toMatch(NOT_OFFICIAL)
        expect(src.label.trim().length).toBeGreaterThan(3)
        expect(src.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      }
      const lines = FAMILY_TOPICS.flatMap((id) => s.topics[id])
      for (const line of lines) {
        expect(line.src.length, `${s.templeId}: ${line.text}`).toBeGreaterThan(0)
        for (const i of line.src) expect(s.sources[i], `${s.templeId} src ${i}`).toBeDefined()
      }
      s.sources.forEach((_, i) => expect(lines.some((l) => l.src.includes(i)), `${s.templeId} unused src ${i}`).toBe(true))
    }
  })

  it('use short plain lines with no guesses or sales words', () => {
    for (const s of FAMILY_SHEETS) {
      for (const id of FAMILY_TOPICS) {
        expect(s.topics[id].length, `${s.templeId}/${id}`).toBeLessThanOrEqual(4)
        for (const line of s.topics[id]) {
          expect(line.text.length, `${s.templeId}/${id}`).toBeLessThanOrEqual(240)
          expect(line.text).not.toMatch(/\b(probably|likely|we think|we estimate|estimated|approximately|magical|must-visit|best deal|book now|guaranteed)\b/i)
        }
      }
    }
  })

  it('has a translated heading for every topic in each language file it ships with', () => {
    for (const id of FAMILY_TOPICS) {
      expect(en[FAMILY_TOPIC_KEYS[id]]).toBe(FAMILY_TOPIC_TITLES[id][1])
      expect(FAMILY_TOPIC_TITLES[id][0]).toBe(FAMILY_TOPIC_KEYS[id])
    }
  })

  it('renders every topic, says plainly when nothing is published, and links each line to its page', () => {
    const tirumala = FAMILY_SHEETS.find((s) => s.templeId === 'tirumala')!
    const temple = TEMPLES.find((t) => t.id === 'tirumala')!
    const html = renderFamilySheet(tirumala, temple)
    expect(html).toContain('id="family"')
    for (const id of FAMILY_TOPICS) expect(html).toContain(`id="family-${id}"`)
    expect(html).toContain(`${publishedTopicCount(tirumala)} of 8 topics`)
    for (const src of tirumala.sources) expect(html).toContain(src.url.replaceAll('&', '&amp;'))
    expect(html).toContain('target="_blank" rel="noopener noreferrer"')

    const empty = { ...tirumala, topics: { ...tirumala.topics, water: [] } }
    expect(renderFamilySheet(empty, temple)).toMatch(/id="family-water"><h3>Drinking water<\/h3><p class="fvs-none">Not published on the temple’s official pages/)
  })

  it('drops any line whose only source is not official, as a second guard', () => {
    const temple = TEMPLES[0]
    const sheet = {
      templeId: temple.id,
      checkedOn: '2026-12-31',
      topics: { seniors: [{ text: 'Press line', src: [0] }], mobility: [], children: [], food: [], medical: [], cloakroom: [], footwear: [], water: [] },
      sources: [{ label: 'A newspaper', url: 'https://example.com/news', kind: 'press', checkedOn: '2026-12-31' }],
    }
    const html = renderFamilySheet(sheet, temple)
    expect(html).not.toContain('Press line')
    expect(html).toContain('0 of 8 topics')
  })

  it('shows headings in the page language and keeps English lines marked as English', () => {
    const sheet = FAMILY_SHEETS.find((s) => s.templeId === 'vaishno-devi')!
    const temple = TEMPLES.find((t) => t.id === 'vaishno-devi')!
    const html = renderFamilySheet(sheet, temple, { locale: 'hi', dict: hi })
    expect(html).toContain(hi.familySheetTitle)
    expect(html).toContain(hi.familyTopicFood)
    expect(html).toContain('<ul lang="en">')
    expect(html).toContain(hi.familySheetEnglish)
  })

  it('appears on the static temple page between Before you go and the guide', () => {
    const temple = TEMPLES.find((t) => t.id === 'shirdi')!
    const family = FAMILY_SHEETS.find((s) => s.templeId === 'shirdi')
    const html = renderTemplePage(temple, TEMPLES, { lastReviewedLabel: '31 Dec 2026', family })
    const at = html.indexOf('id="family"')
    expect(at).toBeGreaterThan(html.indexOf('</dl>'))
    expect(renderTemplePage(temple, TEMPLES, { lastReviewedLabel: '31 Dec 2026' })).not.toContain('id="family"')
  })
})

describe('family visit sheet styles', () => {
  it('use a class prefix no other stylesheet touches (an old print rule hides .family-sheet)', async () => {
    const { readdirSync, readFileSync } = await import('node:fs')
    const files = ['src/index.css', ...readdirSync('src/styles').map((f) => `src/styles/${f}`)].filter((f) => f.endsWith('.css') && !f.endsWith('family.css'))
    for (const f of files) expect(readFileSync(f, 'utf8'), f).not.toMatch(/\.fvs\b/)
    expect(readFileSync('src/components/FamilySheet.tsx', 'utf8')).not.toMatch(/className="family-sheet"/)
  })
})
