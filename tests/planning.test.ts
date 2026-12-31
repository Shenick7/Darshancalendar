import { expect, it } from 'vitest'
import { budget, calendarDay, score } from '../src/lib/planning'
import { verifyPortalInput } from '../src/lib/verifyDomain'
import { TEMPLES } from '../src/data/temples'

it('splits group expenses and rejects invalid values', () => {
  expect(budget(['4', '300', '100', '', '60'])).toEqual({ total: 460, each: 115 })
  for (const n of ['0', '1.5', '-2', '']) expect(budget([n, '1'])).toBeNull()
  expect(budget(['2', '-1'])).toBeNull()
})
it('scores only observed openings by IST calendar day', () => {
  const today = calendarDay(new Date('2026-01-31T19:00Z'))
  expect(today).toBe('2026-02-01')
  const rows = [today, '', '2026-02-02', '2026-01-31'].map((actual) => ({
    temple: 'a',
    rule: 'b',
    title: 'test',
    expected: today,
    actual,
  }))
  expect(score(rows, today)).toEqual({ hits: 1, total: 2 })
})
it('rejects ambiguous links before issuing a verdict', () => {
  for (const raw of [
    'https://online.sai.org.in https://other.example',
    'https://user@online.sai.org.in',
    'https://online.sai.org.in:8443',
  ]) {
    expect(verifyPortalInput(raw, TEMPLES).status).toBe('invalid')
  }
})
