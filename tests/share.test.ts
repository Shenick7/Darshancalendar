import { describe, expect, it } from 'vitest'
import { getTemple } from '../src/data/temples'
import { shareText, templeDeepLink, whatsappShareUrl, xShareUrl } from '../src/lib/share'

describe('share links', () => {
  it('includes the site deep link and official portal', () => {
    const temple = getTemple('tirumala')!
    expect(templeDeepLink(temple)).toBe('https://darshancalendar.vercel.app/?temple=tirumala')
    expect(shareText(temple)).toContain('https://darshancalendar.vercel.app/?temple=tirumala')
    expect(decodeURIComponent(whatsappShareUrl(temple))).toContain('darshancalendar.vercel.app')
    expect(decodeURIComponent(xShareUrl(temple))).toContain('darshancalendar.vercel.app/?temple=tirumala')
  })
})
