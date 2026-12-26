import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  PUSH_COVERED_TEMPLE_IDS,
  PUSH_STORAGE_KEY,
  PUSH_UNSUPPORTED_NOTE,
  PUSH_WORKER_URL,
  VAPID_PUBLIC_KEY,
  isPushCoveredTemple,
  isIosDevice,
  needsIosHomeScreenInstall,
  readSubscribedTempleIds,
  sendTestPush,
  subscribeTemplePush,
  unsubscribeTemplePush,
  urlBase64ToUint8Array,
  writeSubscribedTempleIds,
} from '../src/lib/push'
// @ts-expect-error ESM Cloudflare Worker module has no TS declaration
import { dueQuotaAlerts, encryptWebPushPayload, fromBase64Url, toBase64Url } from '../worker/darshancalendar-push.js'

function createMemoryStorage(): Storage {
  const map = new Map<string, string>()
  return {
    get length() {
      return map.size
    },
    clear: () => map.clear(),
    getItem: (key: string) => map.get(key) ?? null,
    key: (index: number) => Array.from(map.keys())[index] ?? null,
    removeItem: (key: string) => {
      map.delete(key)
    },
    setItem: (key: string, value: string) => {
      map.set(key, String(value))
    },
  }
}

describe('push temple coverage', () => {
  it('gates lock-screen alerts to the Worker temples only', () => {
    expect(PUSH_COVERED_TEMPLE_IDS).toEqual(['tirumala', 'sabarimala'])
    expect(isPushCoveredTemple('tirumala')).toBe(true)
    expect(isPushCoveredTemple('sabarimala')).toBe(true)
    expect(isPushCoveredTemple('kashi')).toBe(false)
    expect(isPushCoveredTemple('ayodhya')).toBe(false)
    expect(PUSH_UNSUPPORTED_NOTE).toContain('Tirumala & Sabarimala')
    expect(PUSH_WORKER_URL).toBe('https://darshancalendar-push.darshancalendar.workers.dev')
    expect(PUSH_STORAGE_KEY).toBe('darshancalendar:push-temples:v1')
    expect(VAPID_PUBLIC_KEY.startsWith('BKqnJYG_')).toBe(true)
  })
})

describe('push helpers', () => {
  beforeEach(() => {
    const storage = createMemoryStorage()
    vi.stubGlobal('window', {
      localStorage: storage,
      navigator: { userAgent: '', maxTouchPoints: 0 },
      matchMedia: () => ({ matches: false }),
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('decodes the VAPID public key to a 65-byte uncompressed P-256 point', () => {
    const bytes = urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
    expect(bytes).toBeInstanceOf(Uint8Array)
    expect(bytes.length).toBe(65)
    expect(bytes[0]).toBe(0x04)
  })

  it('detects iOS Safari outside standalone mode', () => {
    const iphoneUa =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1'
    const androidUa =
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'

    expect(isIosDevice(iphoneUa, 5)).toBe(true)
    expect(isIosDevice('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5)).toBe(true)
    expect(isIosDevice(androidUa, 5)).toBe(false)

    expect(needsIosHomeScreenInstall(iphoneUa, 5, false)).toBe(true)
    expect(needsIosHomeScreenInstall(iphoneUa, 5, true)).toBe(false)
    expect(needsIosHomeScreenInstall(androidUa, 5, false)).toBe(false)
  })

  it('persists and deduplicates subscribed temple IDs in localStorage', () => {
    expect(readSubscribedTempleIds()).toEqual([])
    expect(writeSubscribedTempleIds(['tirumala', 'sabarimala', 'tirumala'])).toEqual([
      'tirumala',
      'sabarimala',
    ])
    expect(readSubscribedTempleIds()).toEqual(['tirumala', 'sabarimala'])
    window.localStorage.setItem(PUSH_STORAGE_KEY, 'not-json')
    expect(readSubscribedTempleIds()).toEqual([])
  })

  it('subscribes, sends a test alert, and unsubscribes cleanly via mocked PushManager', async () => {
    const fakeSub = {
      endpoint: 'https://fcm.googleapis.com/fcm/send/test-token',
      toJSON: () => ({
        endpoint: 'https://fcm.googleapis.com/fcm/send/test-token',
        keys: { p256dh: VAPID_PUBLIC_KEY, auth: 'AAAAAAAAAAAAAAAAAAAAAA' },
      }),
      unsubscribe: vi.fn(async () => true),
    }

    const pushManager = {
      getSubscription: vi.fn(async () => fakeSub),
      subscribe: vi.fn(async () => fakeSub),
    }
    const fakeReg = { pushManager }

    const storage = createMemoryStorage()
    const notif = { permission: 'granted', requestPermission: vi.fn(async () => 'granted') }
    vi.stubGlobal('Notification', notif)
    vi.stubGlobal('window', {
      localStorage: storage,
      PushManager: function PushManager() {},
      Notification: notif,
      navigator: { userAgent: '', maxTouchPoints: 0 },
      matchMedia: () => ({ matches: false }),
    })
    vi.stubGlobal('navigator', {
      userAgent: '',
      maxTouchPoints: 0,
      serviceWorker: {
        register: vi.fn(async () => fakeReg),
        ready: Promise.resolve(fakeReg),
        getRegistration: vi.fn(async () => fakeReg),
      },
    })

    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ ok: true, id: 'abc' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    ) as unknown as typeof fetch

    const subRes = await subscribeTemplePush(['tirumala', 'sabarimala'], fetchMock)
    expect(subRes.templeIds).toEqual(['tirumala', 'sabarimala'])
    expect(readSubscribedTempleIds()).toEqual(['tirumala', 'sabarimala'])

    const testRes = await sendTestPush(fetchMock)
    expect(testRes.ok).toBe(true)

    // Remove one temple -> keeps subscription active for the remaining temple
    const partialRes = await unsubscribeTemplePush('sabarimala', fetchMock)
    expect(partialRes.templeIds).toEqual(['tirumala'])
    expect(fakeSub.unsubscribe).not.toHaveBeenCalled()

    // Remove last temple -> unsubscribes PushSubscription and clears storage
    const finalRes = await unsubscribeTemplePush('tirumala', fetchMock)
    expect(finalRes.templeIds).toEqual([])
    expect(fakeSub.unsubscribe).toHaveBeenCalledTimes(1)
  })
})

describe('Cloudflare Worker quota schedule & RFC 8291 encryption', () => {
  it('detects 24h and 15m IST alert windows for Tirumala 19th–24th quotas', () => {
    expect(PUSH_WORKER_URL).toBe('https://darshancalendar-push.darshancalendar.workers.dev')
    expect(PUSH_STORAGE_KEY).toBe('darshancalendar:push-temples:v1')
    const workerSource = readFileSync(new URL('../worker/darshancalendar-push.js', import.meta.url), 'utf8')
    expect(workerSource).toContain("title: 'Darshan Slot alerts active'")
    expect(workerSource).toContain('https://darshanslot.vercel.app')
    // 23 Jan 2027 10:00 IST = 23 Jan 2027 04:30 UTC -> exactly 24h before 24 Jan 10:00 IST (₹300 SED)
    const at24h = new Date('2027-01-23T04:30:00Z')
    const alerts24h = dueQuotaAlerts(at24h)
    expect(alerts24h.some((a: { rule: { id: string }; window: string }) => a.rule.id === 'ttd-sed' && a.window === '24h')).toBe(true)

    // 24 Jan 2027 09:45 IST = 24 Jan 2027 04:15 UTC -> exactly 15m before 24 Jan 10:00 IST (₹300 SED)
    const at15m = new Date('2027-01-24T04:15:00Z')
    const alerts15m = dueQuotaAlerts(at15m)
    expect(alerts15m.some((a: { rule: { id: string }; window: string }) => a.rule.id === 'ttd-sed' && a.window === '15m')).toBe(true)
  })

  it('encrypts a valid RFC 8291 aes128gcm payload with 86-byte header + GCM tag', async () => {
    const uaKp = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits'])
    const uaPub = new Uint8Array(await crypto.subtle.exportKey('raw', uaKp.publicKey))
    const auth = new Uint8Array(16)
    crypto.getRandomValues(auth)

    const encrypted: Uint8Array = await encryptWebPushPayload(
      {
        endpoint: 'https://fcm.googleapis.com/fcm/send/example',
        keys: { p256dh: toBase64Url(uaPub), auth: toBase64Url(auth) },
      },
      { title: 'Test', body: 'Hello Tirumala' },
    )

    // Header: 16 salt + 4 rs + 1 idlen(65) + 65 keyid = 86 bytes; + plaintext + 1 delimiter + 16 GCM tag
    expect(encrypted.length).toBeGreaterThan(86 + 17)
    expect(encrypted[20]).toBe(65)
    expect(encrypted[21]).toBe(0x04)
    expect(fromBase64Url(toBase64Url(auth))).toEqual(auth)
  })
})
