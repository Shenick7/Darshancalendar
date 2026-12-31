import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { describe, expect, it } from 'vitest'
import { buildOfflineManifest } from '../scripts/prerender.mjs'
import {
  FRESH_PARAM,
  PACKS_KEY,
  SHELL_CACHE,
  packAgeDays,
  parseManifest,
  parseStore,
  readStore,
  refreshIfOutdated,
  removeAllPacks,
  removePack,
  savePack,
  shellFiles,
  templeCacheName,
  templeFiles,
  type OfflineManifest,
  type PackDeps,
} from '../src/lib/offlinePack'
import { en } from '../src/i18n/en'

/* ---------- fakes ---------- */

class FakeCache {
  entries = new Map<string, string>()
  async put(key: string, response: Response) {
    this.entries.set(key, await response.text())
  }
  async match(key: string | Request) {
    const k = typeof key === 'string' ? key : new URL(key.url).pathname
    const body = this.entries.get(k)
    return body === undefined ? undefined : new Response(body)
  }
}
class FakeCaches {
  store = new Map<string, FakeCache>()
  async open(name: string) {
    if (!this.store.has(name)) this.store.set(name, new FakeCache())
    return this.store.get(name)!
  }
  async delete(name: string) {
    return this.store.delete(name)
  }
  async has(name: string) {
    return this.store.has(name)
  }
  async keys() {
    return [...this.store.keys()]
  }
  async match(key: string) {
    for (const cache of this.store.values()) {
      const hit = await cache.match(key)
      if (hit) return hit
    }
    return undefined
  }
}
class FakeStorage {
  data = new Map<string, string>()
  getItem(k: string) {
    return this.data.get(k) ?? null
  }
  setItem(k: string, v: string) {
    this.data.set(k, v)
  }
  removeItem(k: string) {
    this.data.delete(k)
  }
}

function manifest(build: string): OfflineManifest {
  return {
    build,
    shell: ['/', `/assets/index-${build}.js`, '/assets/index.css'],
    temples: {
      tirumala: { files: [`/assets/tirumala-${build}.js`], pages: { en: '/temple/tirumala/', hi: '/hi/temple/tirumala/' } },
      kashi: { files: [`/assets/kashi-${build}.js`], pages: { en: '/temple/kashi/', hi: '/hi/temple/kashi/' } },
    },
    locales: { hi: [`/assets/hi-${build}.js`] },
  }
}

function setup(build = 'a', { failPath }: { failPath?: string } = {}) {
  const caches = new FakeCaches()
  const storage = new FakeStorage()
  const site = { build }
  const requested: string[] = []
  const fetchFn = (async (input: string) => {
    requested.push(input)
    const url = new URL(input, 'https://x.test')
    expect(url.searchParams.has(FRESH_PARAM)).toBe(true)
    if (url.pathname === '/offline-pack.json') return new Response(JSON.stringify(manifest(site.build)))
    if (url.pathname === failPath) return new Response('nope', { status: 503 })
    return new Response(`body of ${url.pathname}`)
  }) as unknown as typeof fetch
  let clock = new Date('2026-12-31T10:00:00Z')
  const deps: PackDeps = { caches: caches as unknown as CacheStorage, fetch: fetchFn, storage, now: () => clock }
  return { caches, storage, site, requested, deps, setNow: (d: Date) => (clock = d) }
}

/* ---------- tests ---------- */

describe('offline pack file lists', () => {
  it('reads only same-site paths from the manifest', () => {
    const parsed = parseManifest({
      build: 'b',
      shell: ['/', 'https://evil.example/x.js', '/assets/a.js', '/../etc'],
      temples: { tirumala: { files: ['/assets/t.js', '//evil.example'], pages: { en: '/temple/tirumala/', xx1: '/x' } }, 'BAD ID': { files: [] } },
      locales: { hi: ['/assets/hi.js', 'javascript:alert(1)'] },
    })
    expect(parsed).toEqual({
      build: 'b',
      shell: ['/', '/assets/a.js'],
      temples: { tirumala: { files: ['/assets/t.js'], pages: { en: '/temple/tirumala/' } } },
      locales: { hi: ['/assets/hi.js'] },
    })
    expect(parseManifest({ build: 'b', shell: ['/assets/a.js'] })).toBeNull()
    expect(parseManifest(null)).toBeNull()
  })

  it('adds language files and the English plus chosen-language guide page', () => {
    const m = manifest('a')
    expect(shellFiles(m, ['hi', 'en'])).toEqual(['/', '/assets/index-a.js', '/assets/index.css', '/assets/hi-a.js'])
    expect(templeFiles(m, 'tirumala', ['hi'])).toEqual(['/assets/tirumala-a.js', '/temple/tirumala/', '/hi/temple/tirumala/'])
    expect(templeFiles(m, 'nowhere', ['hi'])).toEqual([])
  })

  it('ignores a damaged saved list', () => {
    expect(parseStore('{not json').packs).toEqual({})
    expect(parseStore(JSON.stringify({ version: 2, packs: {} })).packs).toEqual({})
    expect(parseStore(JSON.stringify({ version: 1, build: 'a', packs: { tirumala: { savedAt: 'never' }, kashi: { savedAt: '2026-12-01T00:00:00Z' } } })).packs).toEqual({
      kashi: { savedAt: '2026-12-01T00:00:00Z', locales: ['en'] },
    })
  })

  it('counts whole days since saving', () => {
    expect(packAgeDays('2026-12-31T10:00:00Z', new Date('2026-12-31T23:00:00Z'))).toBe(0)
    expect(packAgeDays('2026-12-20T10:00:00Z', new Date('2026-12-31T10:00:00Z'))).toBe(11)
  })
})

describe('saving and removing packs', () => {
  it('saves the shell and the temple files, with the time it was saved', async () => {
    const { caches, deps, storage } = setup()
    const pack = await savePack(deps, 'tirumala', 'hi')
    expect(pack).toEqual({ savedAt: '2026-12-31T10:00:00.000Z', locales: ['hi'] })
    expect([...caches.store.get(SHELL_CACHE)!.entries.keys()]).toEqual(['/', '/assets/index-a.js', '/assets/index.css', '/assets/hi-a.js'])
    expect([...caches.store.get(templeCacheName('tirumala'))!.entries.keys()]).toEqual([
      '/assets/tirumala-a.js',
      '/temple/tirumala/',
      '/hi/temple/tirumala/',
    ])
    expect(readStore({ storage }).build).toBe('a')
  })

  it('writes nothing when a download fails, so no half pack is left', async () => {
    const { caches, deps, storage } = setup('a', { failPath: '/temple/tirumala/' })
    await expect(savePack(deps, 'tirumala', 'en')).rejects.toThrow()
    expect(caches.store.has(templeCacheName('tirumala'))).toBe(false)
    expect(storage.getItem(PACKS_KEY)).toBeNull()
  })

  it('refuses a temple the site does not list', async () => {
    const { deps } = setup()
    await expect(savePack(deps, 'atlantis', 'en')).rejects.toThrow('unknown temple')
  })

  it('after a new deploy, refreshes every saved pack from the same build', async () => {
    const { caches, deps, site, setNow, storage } = setup()
    await savePack(deps, 'tirumala', 'en')
    await savePack(deps, 'kashi', 'hi')
    site.build = 'b'
    setNow(new Date('2027-01-02T08:00:00Z'))
    expect(await refreshIfOutdated(deps)).toBe(true)
    expect(caches.store.get(templeCacheName('tirumala'))!.entries.has('/assets/tirumala-b.js')).toBe(true)
    expect(caches.store.get(templeCacheName('kashi'))!.entries.has('/assets/kashi-b.js')).toBe(true)
    expect(caches.store.get(SHELL_CACHE)!.entries.has('/assets/hi-b.js')).toBe(true)
    const store = readStore({ storage })
    expect(store.build).toBe('b')
    expect(store.packs.tirumala.savedAt).toBe('2027-01-02T08:00:00.000Z')
    expect(store.packs.kashi).toEqual({ savedAt: '2027-01-02T08:00:00.000Z', locales: ['hi'] })
    expect(await refreshIfOutdated(deps)).toBe(false)
  })

  it('removes one pack, and the shell with the last one', async () => {
    const { caches, deps, storage } = setup()
    await savePack(deps, 'tirumala', 'en')
    await savePack(deps, 'kashi', 'en')
    await removePack(deps, 'tirumala')
    expect(caches.store.has(templeCacheName('tirumala'))).toBe(false)
    expect(caches.store.has(SHELL_CACHE)).toBe(true)
    await removePack(deps, 'kashi')
    expect(caches.store.has(SHELL_CACHE)).toBe(false)
    expect(storage.getItem(PACKS_KEY)).toBeNull()
  })

  it('remove all clears only pack caches', async () => {
    const { caches, deps } = setup()
    await caches.open('darshanslot-v2')
    await savePack(deps, 'tirumala', 'en')
    await removeAllPacks(deps)
    expect(await caches.keys()).toEqual(['darshanslot-v2'])
  })
})

describe('build-time pack manifest', () => {
  const vite = {
    'index.html': { file: 'assets/index-X.js', css: ['assets/index-X.css'], isEntry: true, imports: ['_shared.js'] },
    '_shared.js': { file: 'assets/shared-S.js' },
    'src/data/guides/tirumala.ts': { file: 'assets/tirumala-T.js', isDynamicEntry: true, imports: ['_shared.js'] },
    'src/i18n/hi.ts': { file: 'assets/hi-H.js', isDynamicEntry: true },
    'src/i18n/names-hi.ts': { file: 'assets/names-hi-N.js', isDynamicEntry: true },
    'src/i18n/prose-hi.ts': { file: 'assets/prose-hi-P.js', isDynamicEntry: true },
    'src/components/VisitSheet.tsx': { file: 'assets/VisitSheet-V.js', isDynamicEntry: true },
  }
  it('splits shell, temple and language files', () => {
    const m = buildOfflineManifest(vite, ['tirumala', 'kashi'], ['en', 'hi'])
    expect(m.build).toBe('assets/index-X.js')
    expect(m.shell).toEqual(expect.arrayContaining(['/', '/temple.css', '/assets/index-X.js', '/assets/index-X.css', '/assets/shared-S.js', '/assets/VisitSheet-V.js']))
    expect(m.shell).not.toContain('/assets/tirumala-T.js')
    expect(m.temples.tirumala).toEqual({ files: ['/assets/tirumala-T.js'], pages: { en: '/temple/tirumala/', hi: '/hi/temple/tirumala/' } })
    expect(m.temples.kashi.files).toEqual([])
    expect(m.locales.hi).toEqual(['/assets/hi-H.js', '/assets/names-hi-N.js', '/assets/prose-hi-P.js'])
    expect(parseManifest(m)).not.toBeNull()
  })
})

describe('service worker and packs', () => {
  const source = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8')

  function loadWorker(caches: FakeCaches, fetchImpl: (req: Request) => Promise<Response>) {
    const handlers: Record<string, (event: unknown) => void> = {}
    const self = {
      addEventListener: (type: string, fn: (event: unknown) => void) => (handlers[type] = fn),
      location: { origin: 'https://site.test' },
      skipWaiting: () => Promise.resolve(),
      clients: { claim: () => Promise.resolve() },
    }
    runInNewContext(source, { self, caches, fetch: fetchImpl, URL, Response, Promise })
    return handlers
  }

  it('keeps saved packs when a new version activates', async () => {
    const caches = new FakeCaches()
    for (const name of ['darshanslot-v1', 'darshanslot-v2', SHELL_CACHE, templeCacheName('tirumala')]) await caches.open(name)
    const handlers = loadWorker(caches, () => Promise.reject(new Error('offline')))
    let done: Promise<unknown> = Promise.resolve()
    handlers.activate({ waitUntil: (p: Promise<unknown>) => (done = p) })
    await done
    expect((await caches.keys()).sort()).toEqual(['darshanslot-pack-shell', 'darshanslot-pack-t-tirumala', 'darshanslot-v2'])
  })

  it('lets a pack download go to the network untouched', () => {
    const handlers = loadWorker(new FakeCaches(), () => Promise.reject(new Error('offline')))
    let responded = false
    handlers.fetch({
      request: { method: 'GET', url: `https://site.test/assets/a.js?${FRESH_PARAM}=1`, mode: 'cors' },
      respondWith: () => (responded = true),
    })
    expect(responded).toBe(false)
  })

  it('offline, opens the saved pack page rather than a newer page from the main cache', async () => {
    const caches = new FakeCaches()
    await (await caches.open('darshanslot-v2')).put('/', new Response('main'))
    await (await caches.open(SHELL_CACHE)).put('/', new Response('packed'))
    const handlers = loadWorker(caches, () => Promise.reject(new Error('offline')))
    let reply: Promise<Response> | null = null
    handlers.fetch({
      request: { method: 'GET', url: 'https://site.test/?temple=tirumala', mode: 'navigate' },
      respondWith: (p: Promise<Response>) => (reply = p),
    })
    expect(reply).not.toBeNull()
    expect(await (await reply!).text()).toBe('packed')
  })
})

describe('offline wording', () => {
  it('always tells the reader a saved copy can be out of date', () => {
    expect(en.opOfflineBanner).toMatch(/\{date\}/)
    expect(en.opOfflineBanner).toMatch(/out of date/)
    expect(en.opMayBeOld).toMatch(/official page/)
    expect(en.opComputedOffline).toMatch(/not a live reading/)
  })
})
