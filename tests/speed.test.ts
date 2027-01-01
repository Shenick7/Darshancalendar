import { describe, expect, it } from 'vitest'
import { getIstParts } from '../src/lib/ist'
import { dateFormat } from '../src/lib/dateFormat'

function viaIntl(date: Date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short', hourCycle: 'h23',
  }).formatToParts(date)
  const read = (t: string) => parts.find((p) => p.type === t)?.value ?? '0'
  const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(read('weekday'))
  return { year: +read('year'), month: +read('month'), day: +read('day'), hour: +read('hour'), minute: +read('minute'), second: +read('second'), weekday: wd }
}

describe('speed: IST parts without building a formatter', () => {
  it('matches Intl Asia/Kolkata for dates from 2020 to 2035, including IST midnight edges', () => {
    const start = Date.UTC(2020, 0, 1)
    const end = Date.UTC(2035, 11, 31)
    for (let i = 0; i < 3000; i++) {
      const d = new Date(start + Math.floor(((end - start) * i) / 3000) + i * 7919)
      expect(getIstParts(d)).toEqual(viaIntl(d))
    }
    // 18:29:59 and 18:30:00 UTC are the last and first seconds of an IST day.
    for (const iso of ['2026-12-31T18:29:59Z', '2026-12-31T18:30:00Z', '2027-02-28T18:30:00Z', '2028-02-28T18:30:00Z']) {
      expect(getIstParts(new Date(iso))).toEqual(viaIntl(new Date(iso)))
    }
  })

  it('reuses one formatter per locale and options', () => {
    const a = dateFormat('hi-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short' })
    const b = dateFormat('hi-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short' })
    const c = dateFormat('ta-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short' })
    expect(a).toBe(b)
    expect(a).not.toBe(c)
  })
})
