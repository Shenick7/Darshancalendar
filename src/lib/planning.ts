import { istDateStamp } from './ist'

export function calendarDay(date: Date) {
  return istDateStamp(date).replace(/^(....)(..)(..)$/, '$1-$2-$3')
}

export type Entry = { temple: string; rule: string; title: string; expected: string; actual: string }

export function score(entries: Entry[], today: string) {
  const confirmed = entries.filter((e) => e.actual && e.actual <= today)
  const hits = confirmed.filter((e) => e.actual === e.expected).length
  return { hits, total: confirmed.length }
}

export function budget(inputs: string[]) {
  const [people, ...costs] = inputs.map(Number)
  if (
    !Number.isInteger(people) ||
    people < 1 ||
    people > 1000 ||
    costs.some((n) => !Number.isFinite(n) || n < 0 || n > 1e9)
  )
    return null
  const total = costs.reduce((a, b) => a + b, 0)
  return { total, each: total / people }
}
