import { describe, expect, it } from 'vitest'
import { DEFAULT_SITE_URL, resolveSiteUrl } from '../site.config.js'

describe('site address', () => {
  it('defaults to the Cloudflare Pages origin', () => {
    expect(DEFAULT_SITE_URL).toBe('https://darshanslot.pages.dev')
    expect(resolveSiteUrl({})).toBe(DEFAULT_SITE_URL)
    expect(resolveSiteUrl({ VITE_SITE_URL: '  ' })).toBe(DEFAULT_SITE_URL)
  })

  it('accepts an https origin from VITE_SITE_URL', () => {
    expect(resolveSiteUrl({ VITE_SITE_URL: 'https://darshanslot.vercel.app' })).toBe(
      'https://darshanslot.vercel.app',
    )
    expect(resolveSiteUrl({ VITE_SITE_URL: 'https://darshan.example' })).toBe('https://darshan.example')
  })

  it('rejects a URL with a path, query, or non-https scheme', () => {
    expect(() => resolveSiteUrl({ VITE_SITE_URL: 'https://darshanslot.pages.dev/' })).toThrow(/https origin/)
    expect(() => resolveSiteUrl({ VITE_SITE_URL: 'http://darshanslot.pages.dev' })).toThrow(/https origin/)
    expect(() => resolveSiteUrl({ VITE_SITE_URL: 'https://darshanslot.pages.dev/?x=1' })).toThrow(/https origin/)
  })
})
