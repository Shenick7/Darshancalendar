/**
 * Shared, cached Intl.DateTimeFormat objects. Building a formatter is slow (often a
 * millisecond or more on a phone), and the temple sheet formats hundreds of dates on
 * open. A formatter never changes once made, so one per locale + options is reused.
 */
const cache = new Map<string, Intl.DateTimeFormat>()
const MAX = 300

export function dateFormat(locales?: string | string[], options?: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = JSON.stringify([locales ?? null, options ?? null])
  let formatter = cache.get(key)
  if (!formatter) {
    if (cache.size >= MAX) cache.clear()
    formatter = new Intl.DateTimeFormat(locales, options)
    cache.set(key, formatter)
  }
  return formatter
}
