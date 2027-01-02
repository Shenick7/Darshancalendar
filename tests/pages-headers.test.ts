import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const vercel = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')) as {
  headers: Array<{ source: string; headers: Array<{ key: string; value: string }> }>
}
const pagesHeaders = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8')
const pagesRedirects = readFileSync(new URL('../public/_redirects', import.meta.url), 'utf8')

function vercelHeader(source: string, key: string): string {
  const rule = vercel.headers.find((entry) => entry.source === source)
  const header = rule?.headers.find((entry) => entry.key === key)
  if (!header) throw new Error(`missing ${key} on ${source}`)
  return header.value
}

describe('Cloudflare Pages header and redirect files', () => {
  it('copies the Vercel CSP, adding only the public alerts worker and Cloudflare Web Analytics', () => {
    const csp = vercelHeader('/(.*)', 'Content-Security-Policy')
    const pagesCsp = csp.replace(
      "connect-src 'self' https://darshancalendar-push.darshancalendar.workers.dev",
      "connect-src 'self' https://darshancalendar-push.darshancalendar.workers.dev https://india-intel-worker.darshancalendar.workers.dev",
    ).replace("script-src 'self';", "script-src 'self' https://static.cloudflareinsights.com/beacon.min.js;")
    .replace(
      'https://india-intel-worker.darshancalendar.workers.dev;',
      'https://india-intel-worker.darshancalendar.workers.dev https://cloudflareinsights.com;',
    )
    expect(pagesHeaders).toContain(`Content-Security-Policy: ${pagesCsp}`)
    expect(pagesCsp).toContain('https://india-intel-worker.darshancalendar.workers.dev')
    expect(csp).not.toContain('india-intel-worker')
  })

  it('copies the other Vercel security headers', () => {
    for (const key of [
      'X-Content-Type-Options',
      'Referrer-Policy',
      'Permissions-Policy',
      'X-Frame-Options',
    ]) {
      expect(pagesHeaders).toContain(`${key}: ${vercelHeader('/(.*)', key)}`)
    }
  })

  it('copies cache and content-type rules, detaching Cache-Control where Pages would join values', () => {
    expect(pagesHeaders).toContain(`/assets/*\n  Cache-Control: ${vercelHeader('/assets/(.*)', 'Cache-Control')}`)
    expect(pagesHeaders).toContain('! Cache-Control\n  Cache-Control: public, max-age=0, must-revalidate')
    expect(pagesHeaders).toContain(`Service-Worker-Allowed: ${vercelHeader('/sw.js', 'Service-Worker-Allowed')}`)
    expect(pagesHeaders).toContain(
      `Cache-Control: ${vercelHeader('/temple/(.*)', 'Cache-Control')}`,
    )
    expect(pagesHeaders).toContain(`Content-Type: ${vercelHeader('/calendar/(.*)', 'Content-Type')}`)
    expect(pagesHeaders).toContain(`Cache-Control: ${vercelHeader('/calendar/(.*)', 'Cache-Control')}`)
  })

  it('does not turn the host-based Vercel redirects into path redirects', () => {
    const rules = pagesRedirects
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'))
    expect(rules).toEqual([])
    expect(pagesRedirects).toContain('darshancalendar.vercel.app')
  })
})
