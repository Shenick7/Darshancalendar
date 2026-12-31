import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LIVE_STREAMS, LIVE_STATUS_TEMPLES, liveStreamFor } from '../src/data/liveStreams'
import { TEMPLES } from '../src/data/temples'
import { en } from '../src/i18n/en'
import {
  isTtdLive,
  istDay,
  parseTtdBulletinApi,
  parseTtdBulletinText,
  parseTtdTokens,
  plainText,
  ttdLiveView,
  type TtdLive,
} from '../src/lib/live'
import { onRequestGet } from '../functions/api/live/tirumala'

// The "TIRUMALA UPDATES" box as tirumala.org served it on 31 Dec 2026 (markup trimmed).
const TTD_HOME = `
<td><span>TIRUMALA UPDATES</span><table><tr><td><span>Slotted Sarva Darshan</span></td></tr>
<tr><td><strong>Running Slot:<br/><span style="color:#ff6600">1 on 01-Jan-2027</span><br/>
Balance tickets for 01-Jan-2027: <span style="color:#ff6600">0</span><br/>
Note: Live tickets status may vary by the time pilgrim reaches physically at the counters.</strong></td></tr></table></td>`

// TTD's bulletin of 31 Dec 2026 (news.tirumala.org), as plain text.
const BULLETIN_31 =
  'Total pilgrims who had darshan on 30.12.2026: 84,085 Tonsures: 18,856 Hundi kanukalu: 4.61 CR Laddu sale..4.70Lac ' +
  'Annaprasadam…1.93 Lac Ashwini hospital …2,896 Present Situation on 31-12-2026: Waiting Compartments..06 ' +
  'Approx. Darsan Time for Sarvadarshanam (with out SSD Tokens)…5 H.'

describe('TTD token counter', () => {
  it('reads the running slot, the day and the tokens left', () => {
    expect(parseTtdTokens(TTD_HOME)).toEqual({ runningSlot: '1', forDate: '2027-01-01', balance: 0 })
  })

  it('reads nothing when the two lines speak of different days', () => {
    const mixed = TTD_HOME.replace('Balance tickets for 01-Jan-2027', 'Balance tickets for 02-Jan-2027')
    expect(parseTtdTokens(mixed)).toBeNull()
  })

  it('reads nothing when the box is missing', () => {
    expect(parseTtdTokens('<html><body>Flash News only</body></html>')).toBeNull()
  })
})

describe('TTD daily bulletin', () => {
  it('reads compartments and hours from the present-situation part only', () => {
    expect(parseTtdBulletinText(BULLETIN_31)).toEqual({ situationDate: '2026-12-31', compartments: 6, hours: 5 })
  })

  it('accepts the other spellings TTD uses', () => {
    const text = 'Present Situation on 29.12.2026: Waiting Compartments: 31 Approx. Darshan Time for Sarvadarshanam 12 Hrs'
    expect(parseTtdBulletinText(text)).toEqual({ situationDate: '2026-12-29', compartments: 31, hours: 12 })
  })

  it('keeps hours alone when compartments are not given as a number', () => {
    const text = 'Present Situation on 01-01-2027: All compartments full, queue line outside. Approx. Darsan Time for Sarvadarshanam…18 H.'
    expect(parseTtdBulletinText(text)).toEqual({ situationDate: '2027-01-01', compartments: null, hours: 18 })
  })

  it('never takes yesterday’s totals for today’s queue', () => {
    expect(parseTtdBulletinText('Total pilgrims who had darshan on 30.12.2026: 84,085 Tonsures: 18,856')).toBeNull()
  })

  it('reads the newest readable post from the WordPress answer, with its publish time', () => {
    const api = [
      { date_gmt: '2026-12-31T01:40:12', link: 'https://news.tirumala.org/total-pilgrims-who-had-darshan-on-30-12-2026-84085/', content: { rendered: `<p>${BULLETIN_31.replace(/…/g, '&#8230;')}</p>` } },
      { date_gmt: '2026-12-30T01:35:00', link: 'https://news.tirumala.org/older/', content: { rendered: '<p>Present Situation on 30-12-2026: Waiting Compartments..31</p>' } },
    ]
    expect(parseTtdBulletinApi(api)).toEqual({
      situationDate: '2026-12-31',
      compartments: 6,
      hours: 5,
      publishedAt: '2026-12-31T01:40:12Z',
      url: 'https://news.tirumala.org/total-pilgrims-who-had-darshan-on-30-12-2026-84085/',
    })
  })

  it('drops a link that is not on TTD’s news site', () => {
    const api = [{ date_gmt: '2026-12-31T01:40:12', link: 'https://example.com/x', content: { rendered: BULLETIN_31 } }]
    expect(parseTtdBulletinApi(api)?.url).toBeNull()
  })

  it('answers null for anything that is not a list of posts', () => {
    expect(parseTtdBulletinApi({ code: 'rest_disabled' })).toBeNull()
  })

  it('turns HTML into plain text', () => {
    expect(plainText('<p>A&nbsp;&amp;&#8230;<script>x()</script> B</p>')).toBe('A &… B')
  })
})

describe('what may be shown, and when', () => {
  const tokens = { runningSlot: '1', forDate: '2027-01-01', balance: 0 }
  const bulletin = { situationDate: '2026-12-31', compartments: 6, hours: 5, publishedAt: '2026-12-31T01:40:12Z', url: null }
  const data: TtdLive = { readAt: '2026-12-31T09:55:00Z', tokens, bulletin }

  it('shows tokens for tomorrow and today’s bulletin', () => {
    const view = ttdLiveView(data, new Date('2026-12-31T10:00:00Z'))
    expect(view.tokens).toEqual(tokens)
    expect(view.bulletinState).toBe('today')
    expect(view.bulletin?.hours).toBe(5)
  })

  it('hides yesterday’s bulletin figures after midnight in India', () => {
    const late = { ...data, readAt: '2026-12-31T18:35:00Z' }
    const view = ttdLiveView(late, new Date('2026-12-31T18:40:00Z')) // 00:10 IST on 1 Jan
    expect(istDay(new Date('2026-12-31T18:40:00Z'))).toBe('2027-01-01')
    expect(view.bulletinState).toBe('not-yet')
    expect(view.bulletin).toBeNull()
    expect(view.tokens).toEqual(tokens) // tokens for 1 Jan are today's now
  })

  it('shows nothing from a read older than 30 minutes', () => {
    const view = ttdLiveView(data, new Date('2026-12-31T10:30:00Z'))
    expect(view.readAt).toBeNull()
    expect(view.tokens).toBeNull()
    expect(view.bulletinState).toBe('none')
  })

  it('drops a token count for a day that is past', () => {
    const view = ttdLiveView({ ...data, tokens: { ...tokens, forDate: '2026-12-30' } }, new Date('2026-12-31T10:00:00Z'))
    expect(view.tokens).toBeNull()
  })

  it('checks the API answer’s shape', () => {
    expect(isTtdLive(data)).toBe(true)
    expect(isTtdLive({ readAt: 'x', tokens: { runningSlot: 1 }, bulletin: null })).toBe(false)
    expect(isTtdLive(null)).toBe(false)
  })
})

describe('the /api/live/tirumala function', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  function stubCache() {
    const store = new Map<string, Response>()
    vi.stubGlobal('caches', {
      default: {
        match: async (request: Request) => store.get(request.url)?.clone(),
        put: async (request: Request, response: Response) => {
          store.set(request.url, response)
        },
      },
    })
    return store
  }

  it('answers both TTD figures and caches them at the edge', async () => {
    const store = stubCache()
    const fetchMock = vi.fn(async (url: string) =>
      url.startsWith('https://www.tirumala.org/')
        ? new Response(TTD_HOME)
        : new Response(JSON.stringify([{ date_gmt: '2026-12-31T01:40:12', link: 'https://news.tirumala.org/a/', content: { rendered: BULLETIN_31 } }])),
    )
    vi.stubGlobal('fetch', fetchMock)
    const waits: Promise<unknown>[] = []
    const response = await onRequestGet({ request: new Request('https://darshanslot.pages.dev/api/live/tirumala'), waitUntil: (p) => waits.push(p) })
    await Promise.all(waits)
    const body = (await response.json()) as TtdLive
    expect(body.tokens).toEqual({ runningSlot: '1', forDate: '2027-01-01', balance: 0 })
    expect(body.bulletin?.compartments).toBe(6)
    expect(response.headers.get('Cache-Control')).toBe('public, max-age=60, s-maxage=300')
    expect(store.size).toBe(1)

    // A second visit is served from the cache, without reading TTD again.
    await onRequestGet({ request: new Request('https://darshanslot.pages.dev/api/live/tirumala?x=1'), waitUntil: () => undefined })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('answers nulls, cached briefly, when TTD cannot be read', async () => {
    stubCache()
    vi.stubGlobal('fetch', vi.fn(async () => new Response('down', { status: 503 })))
    const response = await onRequestGet({ request: new Request('https://darshanslot.pages.dev/api/live/tirumala'), waitUntil: () => undefined })
    const body = (await response.json()) as TtdLive
    expect(body.tokens).toBeNull()
    expect(body.bulletin).toBeNull()
    expect(response.headers.get('Cache-Control')).toBe('public, max-age=60, s-maxage=60')
  })
})

describe('official live streams', () => {
  const host = (url: string) => new URL(url).hostname.replace(/^www\./, '')
  // A stream may sit off the trust's own site only where the trust's site links to it.
  const LINKED_OFF_SITE: Record<string, string> = { 'svbcttd.com': 'tirumala.org', 'live.sgpc.net': 'sgpc.net' }

  it('links only https pages on the trust’s own site, or a channel that site links to', () => {
    for (const stream of LIVE_STREAMS) {
      expect(stream.url.startsWith('https://'), stream.templeId).toBe(true)
      const streamHost = host(stream.url)
      const foundHost = host(stream.foundOn)
      expect(streamHost === foundHost || LINKED_OFF_SITE[streamHost] === foundHost, stream.templeId).toBe(true)
      expect(stream.url).not.toMatch(/youtube\.com|youtu\.be|facebook\.com/)
      expect(stream.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
  })

  it('belongs to real temples whose official site is confirmed', () => {
    for (const stream of LIVE_STREAMS) {
      const temple = TEMPLES.find((item) => item.id === stream.templeId)
      expect(temple, stream.templeId).toBeDefined()
      expect(temple?.domainUnconfirmed ?? false, stream.templeId).toBe(false)
    }
    expect(new Set(LIVE_STREAMS.map((stream) => stream.templeId)).size).toBe(LIVE_STREAMS.length)
  })

  it('has TTD’s SVBC for Tirumala, and live figures for Tirumala only', () => {
    expect(liveStreamFor('tirumala')?.url).toBe('https://www.svbcttd.com/')
    expect([...LIVE_STATUS_TEMPLES]).toEqual(['tirumala'])
  })

  it('has every live-now string in English', () => {
    for (const key of ['lnTitle', 'lnTokens', 'lnHours', 'lnReadAt', 'lnWatch', 'lnStreamBy'] as const) expect(en[key]).toBeTruthy()
  })
})

describe('the service worker', () => {
  it('never caches live figures', () => {
    const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8')
    expect(sw).toContain("if (url.pathname.startsWith('/api/')) return;")
  })
})
