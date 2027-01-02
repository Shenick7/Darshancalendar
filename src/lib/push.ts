export const PUSH_WORKER_URL = 'https://darshancalendar-push.darshancalendar.workers.dev'

export const VAPID_PUBLIC_KEY =
  'BKqnJYG_muHZGSFBG0kstZa3wkXayzA1MG2gX9FV1IJ3teWHWE8iCThFM_CX46qWrLFVpeAgXJmq4Cov2s5zRSA'

export const PUSH_STORAGE_KEY = 'darshancalendar:push-temples:v1'
export const HOUR_ALERT_STORAGE_KEY = 'darshancalendar:ttd-hour-alert:v1'
export const DEFAULT_LEAD_MINUTES = [1440, 15] as const
/** 1 hour before release, used only by the TTD release-day alerts opt-in. */
export const HOUR_LEAD_MINUTES = 60

/** The reminder worker's QUOTA_RULES cover only these shrines (tests keep the two in step). */
export const PUSH_COVERED_TEMPLE_IDS = ['tirumala', 'sabarimala'] as const

export function isPushCoveredTemple(templeId: string): boolean {
  return (PUSH_COVERED_TEMPLE_IDS as readonly string[]).includes(templeId)
}

export function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = atob(base64)
  const buffer = new ArrayBuffer(rawData.length)
  const output = new Uint8Array(buffer)
  for (let i = 0; i < rawData.length; i += 1) {
    output[i] = rawData.charCodeAt(i)
  }
  return output
}

export function isIosDevice(
  userAgent: string = typeof navigator !== 'undefined' ? navigator.userAgent : '',
  maxTouchPoints: number = typeof navigator !== 'undefined' ? navigator.maxTouchPoints || 0 : 0,
): boolean {
  if (/iPhone|iPad|iPod/i.test(userAgent)) return true
  if (/Macintosh/i.test(userAgent) && maxTouchPoints > 1) return true
  return false
}

export function isStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false
  const nav = window.navigator as Navigator & { standalone?: boolean }
  if (nav.standalone === true) return true
  if (typeof window.matchMedia === 'function') {
    return window.matchMedia('(display-mode: standalone)').matches
  }
  return false
}

export function needsIosHomeScreenInstall(
  userAgent?: string,
  maxTouchPoints?: number,
  standalone: boolean = isStandalonePwa(),
): boolean {
  return isIosDevice(userAgent, maxTouchPoints) && !standalone
}

export function isPushSupported(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
}

export function readSubscribedTempleIds(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(PUSH_STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((id): id is string => typeof id === 'string' && id.length > 0)
  } catch {
    return []
  }
}

export function writeSubscribedTempleIds(ids: string[]): string[] {
  const unique = [...new Set(ids.filter((id) => typeof id === 'string' && id.length > 0))]
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(PUSH_STORAGE_KEY, JSON.stringify(unique))
    } catch {
      /* private mode */
    }
  }
  return unique
}

async function getPushRegistration(): Promise<ServiceWorkerRegistration> {
  const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' })
  await navigator.serviceWorker.ready
  return reg
}

async function ensurePushSubscription(): Promise<PushSubscription> {
  const permission =
    Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission()
  if (permission !== 'granted') {
    throw new Error('Notifications were blocked. Allow notifications in browser settings to enable alerts.')
  }
  const reg = await getPushRegistration()
  const existing = await reg.pushManager.getSubscription()
  if (existing) return existing
  return reg.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
  })
}

export function readHourAlertOptIn(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(HOUR_ALERT_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export function writeHourAlertOptIn(on: boolean): void {
  if (typeof window === 'undefined') return
  try {
    if (on) window.localStorage.setItem(HOUR_ALERT_STORAGE_KEY, '1')
    else window.localStorage.removeItem(HOUR_ALERT_STORAGE_KEY)
  } catch {
    /* private mode */
  }
}

/** Existing 24h and 15m reminders stay on. The 1-hour lead is added only after the alerts-page opt-in. */
export function leadMinutesForSubscription(hourAlert: boolean = readHourAlertOptIn()): number[] {
  return hourAlert ? [1440, HOUR_LEAD_MINUTES, 15] : [...DEFAULT_LEAD_MINUTES]
}

export async function subscribeTemplePush(
  templeIds: string[],
  fetchImpl: typeof fetch = fetch,
  leadMinutes: number[] = leadMinutesForSubscription(),
): Promise<{ ok: true; templeIds: string[] }> {
  if (!isPushSupported()) {
    throw new Error('Push notifications are not supported in this browser.')
  }
  const cleanIds = [...new Set(templeIds.filter((id) => id.length > 0))]
  if (cleanIds.length === 0) {
    throw new Error('Choose at least one temple for reminders.')
  }
  const subscription = await ensurePushSubscription()
  const res = await fetchImpl(`${PUSH_WORKER_URL}/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      subscription: subscription.toJSON(),
      templeIds: cleanIds,
      leadMinutes,
    }),
  })
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string }
  if (!res.ok || !data.ok) {
    throw new Error(data.error || `Could not save reminder (HTTP ${res.status}).`)
  }
  const saved = writeSubscribedTempleIds(cleanIds)
  return { ok: true, templeIds: saved }
}

export async function unsubscribeTemplePush(
  templeId?: string,
  fetchImpl: typeof fetch = fetch,
): Promise<{ ok: true; templeIds: string[] }> {
  const current = readSubscribedTempleIds()
  const remaining = templeId ? current.filter((id) => id !== templeId) : []

  if (remaining.length > 0) {
    return subscribeTemplePush(remaining, fetchImpl)
  }

  if (isPushSupported()) {
    const reg = await navigator.serviceWorker.getRegistration('/')
    const sub = reg ? await reg.pushManager.getSubscription() : null
    if (sub) {
      await fetchImpl(`${PUSH_WORKER_URL}/unsubscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ endpoint: sub.endpoint }),
      }).catch(() => undefined)
      await sub.unsubscribe().catch(() => undefined)
    }
  }

  writeSubscribedTempleIds([])
  writeHourAlertOptIn(false)
  return { ok: true, templeIds: [] }
}

export async function sendTestPush(
  fetchImpl: typeof fetch = fetch,
): Promise<{ ok: boolean; error?: string }> {
  if (!isPushSupported()) {
    return { ok: false, error: 'Push notifications are not supported in this browser.' }
  }
  const reg = await navigator.serviceWorker.getRegistration('/')
  const sub = reg ? await reg.pushManager.getSubscription() : null
  if (!sub) {
    return { ok: false, error: 'Enable phone reminders first.' }
  }
  const res = await fetchImpl(`${PUSH_WORKER_URL}/test`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ subscription: sub.toJSON() }),
  })
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string }
  if (!res.ok || !data.ok) {
    return { ok: false, error: data.error || `Test alert failed (HTTP ${res.status}).` }
  }
  return { ok: true }
}
