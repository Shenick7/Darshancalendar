import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { BOTTOM_NAV_ITEMS, activeTab } from '../src/lib/bottomNav'
import { en } from '../src/i18n/en'

describe('phone tab bar', () => {
  it('has five tabs, Home first, each with an English label', () => {
    expect(BOTTOM_NAV_ITEMS).toHaveLength(5)
    expect(BOTTOM_NAV_ITEMS[0]).toMatchObject({ id: 'home', target: 'main' })
    for (const item of BOTTOM_NAV_ITEMS) expect(en[item.label]).toBeTruthy()
  })

  it('every tab target exists on the page', () => {
    const sources = [
      readFileSync('index.html', 'utf8'),
      readFileSync('src/App.tsx', 'utf8'),
      ...['ReleaseCalendar', 'Festivals', 'PilgrimagePlanner'].map((name) => readFileSync(`src/components/${name}.tsx`, 'utf8')),
    ].join('\n')
    for (const item of BOTTOM_NAV_ITEMS) expect(sources).toMatch(new RegExp(`id="${item.target}"`))
  })

  it('marks Home until a section reaches the line, then the last section above it', () => {
    const tops = [
      { id: 'dates', top: 900 },
      { id: 'festivals', top: 2000 },
      { id: 'plan', top: null },
      { id: 'temples', top: 4000 },
    ]
    expect(activeTab(tops, 300)).toBe('home')
    expect(activeTab([{ id: 'dates', top: 100 }, { id: 'festivals', top: 800 }], 300)).toBe('dates')
    expect(activeTab([{ id: 'dates', top: -2000 }, { id: 'festivals', top: -10 }, { id: 'temples', top: 600 }], 300)).toBe('festivals')
  })
})
