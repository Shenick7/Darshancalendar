import { describe, expect, it } from 'vitest'
import { getTemple } from '../src/data/temples'
import { SITE_URL, templeHistoryUrl, templeIdFromLocation, templePath, templeUrl } from '../src/lib/site'

const isKnown = (id: string) => Boolean(getTemple(id))

describe('temple URL routing', () => {
  it('builds canonical /temple/<id> links on the live host', () => {
    expect(templePath('tirumala')).toBe('/temple/tirumala')
    expect(templeUrl('tirumala')).toBe('https://darshanslot.vercel.app/temple/tirumala')
    expect(templeUrl('tirumala').startsWith(SITE_URL)).toBe(true)
  })

  it('opens a temple from /temple/<id> and from the legacy ?temple= query', () => {
    expect(templeIdFromLocation('/temple/kashi', '', isKnown)).toBe('kashi')
    expect(templeIdFromLocation('/temple/kashi/', '', isKnown)).toBe('kashi')
    expect(templeIdFromLocation('/', '?temple=sabarimala', isKnown)).toBe('sabarimala')
    expect(templeIdFromLocation('/', '?temple=not-a-temple', isKnown)).toBeNull()
    expect(templeIdFromLocation('/temple/not-a-temple', '', isKnown)).toBeNull()
  })

  it('rewrites the address bar to the canonical path and clears it on close', () => {
    expect(templeHistoryUrl('tirumala', 'https://darshanslot.vercel.app/?temple=tirumala')).toBe('/temple/tirumala')
    expect(templeHistoryUrl('kashi', 'https://darshanslot.vercel.app/')).toBe('/temple/kashi')
    expect(templeHistoryUrl(null, 'https://darshanslot.vercel.app/temple/kashi')).toBe('/')
    expect(templeHistoryUrl('ayodhya', 'https://darshanslot.vercel.app/#plan')).toBe('/temple/ayodhya#plan')
  })
})
