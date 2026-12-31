import { describe, expect, it } from 'vitest'
import { SITE_HOST, SITE_URL } from '../src/lib/site'
import { getTemple } from '../src/data/temples'
import { istWallTimeToUtc } from '../src/lib/ist'
import { planForVisit } from '../src/lib/plan'
import { upcomingForTemple } from '../src/lib/quota'
import { buildShareCardModel, wrapText } from '../src/lib/shareCard'

const tirumala = getTemple('tirumala')!
const now = istWallTimeToUtc(2026, 12, 25, 22, 4)

describe('countdown share card', () => {
  it('shows the IST date and time, a dated countdown and the site link', () => {
    const plan = planForVisit(tirumala, 'ttd-arjitha', 2027, 4, now)!
    const model = buildShareCardModel(plan.quota, now)
    expect(model.temple).toBe('Tirumala TTD')
    expect(model.date).toBe('Tue, 19 Jan 2027')
    expect(model.time).toBe('10:00 am IST')
    expect(model.forLine).toBe('For April 2027')
    // A projected date gets no timer: only a date the trust has published counts down.
    expect(model.countdown).toBe('Date not yet confirmed by the trust · as of 25 Dec')
    expect(model.status).toBe('Expected date · confirm on ttdevasthanams.ap.gov.in')
    expect(model.link).toBe(SITE_HOST)
    expect(model.url).toBe(`${SITE_URL}/?temple=tirumala`)
    expect(model.fileName.startsWith('darshanslot-')).toBe(true)
    expect(model.credit).toBe('A Shenick Jain Product')
    expect(model.fileName).toBe('darshanslot-tirumala-ttd-arjitha-20270119.png')
  })

  it('counts down only once the trust has published the date', () => {
    const plan = planForVisit(tirumala, 'ttd-arjitha', 2027, 4, now)!
    const model = buildShareCardModel({ ...plan.quota, sourceKind: 'official-notice' }, now)
    expect(model.countdown).toBe('24 days 11 hr to go · as of 25 Dec')
  })

  it('uses the IST date in the file name, not the UTC one', () => {
    // 1:00 AM IST on 1 Feb is still 31 Jan in UTC.
    const quota = { ...upcomingForTemple(tirumala, now)[0], opensAt: istWallTimeToUtc(2027, 2, 1, 1, 0) }
    expect(buildShareCardModel(quota, now).fileName).toMatch(/-20270201\.png$/)
  })

  it('says the quota has opened once the time has passed', () => {
    const plan = planForVisit(tirumala, 'ttd-sed', 2027, 2, now)!
    const model = buildShareCardModel(plan.quota, now)
    expect(model.kicker).toBe('DARSHAN QUOTA OPENED')
    expect(model.countdown).toContain('check what is left on ttdevasthanams.ap.gov.in')
  })

  it('wraps long titles and trims the last line with an ellipsis', () => {
    const measure = (value: string) => value.length * 10
    expect(wrapText('Kalyanotsavam Unjal Sahasra Deepalankara', 200, measure)).toEqual(['Kalyanotsavam Unjal', 'Sahasra Deepalankara'])
    const cut = wrapText('one two three four five six seven eight', 100, measure, 2)
    expect(cut).toHaveLength(2)
    expect(cut[1].endsWith('…')).toBe(true)
    expect(measure(cut[1])).toBeLessThanOrEqual(100)
  })
})
