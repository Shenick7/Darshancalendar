import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { SHEET_TABS, isSheetTab } from '../src/lib/sheetTabs'
import { en } from '../src/i18n/en'

const app = readFileSync('src/App.tsx', 'utf8')

describe('temple sheet tabs', () => {
  it('has four tabs, Overview first', () => {
    expect(SHEET_TABS).toEqual(['overview', 'guide', 'book', 'visit', 'festivals'])
    expect(isSheetTab('visit')).toBe(true)
    expect(isSheetTab('nope')).toBe(false)
    for (const key of ['stTabOverview', 'stTabBook', 'stTabVisit', 'stTabFestivals', 'stTabsLabel'] as const) expect(en[key]).toBeTruthy()
  })

  it('every tab has a panel wired to its tab button', () => {
    for (const tab of SHEET_TABS) {
      expect(app).toContain(`id="sheet-panel-${tab}" aria-labelledby="sheet-tab-${tab}"`)
    }
  })

  it('keeps every part of the old sheet, each in one tab', () => {
    const parts = [
      'TodayAtGlance', 'YatraCardMaker', 'PushReminderControl', 'BookingRehearsal', 'DressCodeCard',
      'FirstVisit', 'BeforeYouGo', 'FamilyChecklist', 'TempleFestivals', 'CrowdCalendar', "t('freeNotes')",
      "t('checkOfficialSite')", "t('verifyFinalNote'", "templeProse(locale, temple, 'nearestAirport')",
    ]
    const sheet = app.slice(app.indexOf('function TempleSheet('), app.indexOf('function TripMonthPlanner('))
    for (const part of parts) expect(sheet, part).toContain(part)
  })

  it('the dialog always has a title, whatever the tab', () => {
    const sheet = app.slice(app.indexOf('function TempleSheet('), app.indexOf('function TripMonthPlanner('))
    expect(sheet.match(/id="temple-title"/g)?.length).toBe(2)
  })
})
