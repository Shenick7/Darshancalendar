/**
 * Darshan Slot — ₹0 Web Push Reminder Worker
 * Cloudflare Workers + KV (DARSHAN_PUSH_KV) + Cron Trigger (every 15 minutes)
 *
 * Zero third-party dependencies: native Web Crypto RFC 8291 (aes128gcm) + RFC 8292 (VAPID ES256).
 * Secrets stored strictly in Cloudflare Worker bindings:
 *   - DARSHAN_PUSH_KV (kv_namespace)
 *   - VAPID_PUBLIC_KEY (plain_text)
 *   - VAPID_PRIVATE_JWK (secret_text)
 *   - VAPID_SUBJECT (plain_text, e.g. mailto:jainshenick@gmail.com)
 */

const SUB_TTL_SECONDS = 180 * 24 * 60 * 60; // 180 days
const SENT_TTL_SECONDS = 48 * 60 * 60; // 48 hours
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const DEFAULT_LEAD_MINUTES = [1440, 15]; // 24h and 15m before IST opening
const MAX_TEMPLE_IDS = 25;

// Expected IST quota schedule matching src/data/temples.ts
export const QUOTA_RULES = [
  // trust mirrors the site's label: expected (past official notices), reported (press), confirmed (official notice).
  // Tirumala TTD monthly cadence (19th-24th IST, 3 months ahead)
  { id: 'ttd-arjitha', templeId: 'tirumala', templeName: 'Tirumala TTD', title: 'Srivari Arjitha Seva Electronic Dip', trust: 'expected', officialUrl: 'https://ttdevasthanams.ap.gov.in', cadence: { kind: 'monthly', day: 19, hour: 10, minute: 0, monthsAhead: 3 } },
  { id: 'ttd-kalyanam', templeId: 'tirumala', templeName: 'Tirumala TTD', title: 'Kalyanotsavam / Unjal / Sahasra Deepalankara', trust: 'expected', officialUrl: 'https://ttdevasthanams.ap.gov.in', cadence: { kind: 'monthly', day: 22, hour: 10, minute: 0, monthsAhead: 3 } },
  { id: 'ttd-virtual', templeId: 'tirumala', templeName: 'Tirumala TTD', title: 'Virtual Seva quota with darshan slots', trust: 'expected', officialUrl: 'https://ttdevasthanams.ap.gov.in', cadence: { kind: 'monthly', day: 22, hour: 15, minute: 0, monthsAhead: 3 } },
  { id: 'ttd-anga', templeId: 'tirumala', templeName: 'Tirumala TTD', title: 'Angapradakshinam tokens', trust: 'expected', officialUrl: 'https://ttdevasthanams.ap.gov.in', cadence: { kind: 'monthly', day: 23, hour: 10, minute: 0, monthsAhead: 3 } },
  { id: 'ttd-srivani', templeId: 'tirumala', templeName: 'Tirumala TTD', title: 'SRIVANI Trust darshan', trust: 'expected', officialUrl: 'https://ttdevasthanams.ap.gov.in', cadence: { kind: 'monthly', day: 23, hour: 11, minute: 0, monthsAhead: 3 } },
  { id: 'ttd-senior', templeId: 'tirumala', templeName: 'Tirumala TTD', title: 'Senior Citizens / Differently Abled darshan', trust: 'expected', officialUrl: 'https://ttdevasthanams.ap.gov.in', cadence: { kind: 'monthly', day: 23, hour: 15, minute: 0, monthsAhead: 3 } },
  { id: 'ttd-sed', templeId: 'tirumala', templeName: 'Tirumala TTD', title: '₹300 Special Entry Darshan', trust: 'expected', officialUrl: 'https://ttdevasthanams.ap.gov.in', cadence: { kind: 'monthly', day: 24, hour: 10, minute: 0, monthsAhead: 3 } },
  { id: 'ttd-rooms', templeId: 'tirumala', templeName: 'Tirumala TTD', title: 'Tirumala & Tirupati Accommodation', trust: 'expected', officialUrl: 'https://ttdevasthanams.ap.gov.in', cadence: { kind: 'monthly', day: 24, hour: 15, minute: 0, monthsAhead: 3 } },
  { id: 'ttd-general-seva', templeId: 'tirumala', templeName: 'Tirumala TTD', title: 'General Srivari Seva quota', trust: 'confirmed', officialUrl: 'https://ttdevasthanams.ap.gov.in', cadence: { kind: 'fixed', year: 2026, month: 12, day: 28, hour: 11, minute: 0, forLabel: 'February 2027 seva' } },
  { id: 'ttd-homam', templeId: 'tirumala', templeName: 'Tirumala TTD', title: 'Sri Srinivasa Divyanugraha Homam (Alipiri)', trust: 'expected', officialUrl: 'https://ttdevasthanams.ap.gov.in', cadence: { kind: 'monthly', day: 25, hour: 10, minute: 0, monthsAhead: 1 } },
  // Sabarimala Makaravilakku Virtual-Q
  { id: 'sabarimala-makara-1', templeId: 'sabarimala', templeName: 'Sabarimala', title: 'Makaravilakku Virtual-Q (first half)', trust: 'reported', officialUrl: 'https://sabarimalaonline.org', cadence: { kind: 'fixed', year: 2026, month: 12, day: 26, hour: 10, minute: 0, forLabel: '30 Dec – 14 Jan darshan' } },
];

const TRUST_WORDS = {
  confirmed: 'Confirmed',
  expected: 'Expected',
  reported: 'Reported by the press, not yet confirmed:',
};

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function isAllowedOrigin(origin) {
  if (!origin) return false;
  if (origin === 'https://darshanslot.vercel.app') return true;
  if (/^https:\/\/darshanslot-[a-z0-9-]+\.vercel\.app$/i.test(origin)) return true;
  if (origin === 'https://darshancalendar.vercel.app') return true;
  if (/^https:\/\/darshancalendar-[a-z0-9-]+\.vercel\.app$/i.test(origin)) return true;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) return true;
  // Cloudflare Pages home and its preview deployments.
  if (origin === 'https://darshanslot.pages.dev') return true;
  if (/^https:\/\/[a-z0-9-]+\.darshanslot\.pages\.dev$/i.test(origin)) return true;
  return false;
}

function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '';
  const allowOrigin = isAllowedOrigin(origin) ? origin : 'https://darshanslot.vercel.app';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}

function jsonResponse(request, data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...corsHeaders(request),
    },
  });
}

// --- Base64url & byte helpers ---

export function toBase64Url(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = '';
  for (let i = 0; i < arr.length; i++) binary += String.fromCharCode(arr[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function fromBase64Url(str) {
  const pad = '='.repeat((4 - (str.length % 4)) % 4);
  const b64 = (str + pad).replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function concatBytes(...arrays) {
  let total = 0;
  for (const a of arrays) total += a.length;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const a of arrays) {
    out.set(a, offset);
    offset += a.length;
  }
  return out;
}

async function sha256Hex(input) {
  const data = new TextEncoder().encode(input);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function hmacSha256(keyBytes, messageBytes) {
  const key = await crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, messageBytes);
  return new Uint8Array(sig);
}

// --- RFC 8292 VAPID ES256 JWT ---

async function buildVapidJwt(endpoint, vapidPrivateJwkJson, subject) {
  const aud = new URL(endpoint).origin;
  const exp = Math.floor(Date.now() / 1000) + 12 * 60 * 60;
  const enc = new TextEncoder();
  const headerB64 = toBase64Url(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const payloadB64 = toBase64Url(enc.encode(JSON.stringify({ aud, exp, sub: subject })));
  const signingInput = `${headerB64}.${payloadB64}`;

  const jwk = typeof vapidPrivateJwkJson === 'string' ? JSON.parse(vapidPrivateJwkJson) : vapidPrivateJwkJson;
  const privateKey = await crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    privateKey,
    enc.encode(signingInput),
  );
  return `${signingInput}.${toBase64Url(new Uint8Array(sig))}`;
}

// --- RFC 8291 aes128gcm Web Push Encryption ---

export async function encryptWebPushPayload(subscription, payloadObj) {
  const enc = new TextEncoder();
  const uaPublicBytes = fromBase64Url(subscription.keys.p256dh);
  const authSecretBytes = fromBase64Url(subscription.keys.auth);

  if (uaPublicBytes.length !== 65 || uaPublicBytes[0] !== 0x04) {
    throw new Error('Invalid p256dh public key');
  }
  if (authSecretBytes.length !== 16) {
    throw new Error('Invalid auth secret');
  }

  const uaPublicKey = await crypto.subtle.importKey(
    'raw',
    uaPublicBytes,
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    [],
  );

  const asKeyPair = await crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    true,
    ['deriveBits'],
  );
  const asPublicBytes = new Uint8Array(await crypto.subtle.exportKey('raw', asKeyPair.publicKey));
  const ecdhSecret = new Uint8Array(
    await crypto.subtle.deriveBits({ name: 'ECDH', public: uaPublicKey }, asKeyPair.privateKey, 256),
  );

  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);

  // RFC 8291 Section 3.3: IKM derivation
  const prkKey = await hmacSha256(authSecretBytes, ecdhSecret);
  const keyInfo = concatBytes(enc.encode('WebPush: info\0'), uaPublicBytes, asPublicBytes, new Uint8Array([1]));
  const ikm = await hmacSha256(prkKey, keyInfo);

  // RFC 8188 Section 2.2-2.3: CEK and NONCE derivation
  const prk = await hmacSha256(salt, ikm);
  const cekInfo = concatBytes(enc.encode('Content-Encoding: aes128gcm\0'), new Uint8Array([1]));
  const cekBytes = (await hmacSha256(prk, cekInfo)).slice(0, 16);
  const nonceInfo = concatBytes(enc.encode('Content-Encoding: nonce\0'), new Uint8Array([1]));
  const nonceBytes = (await hmacSha256(prk, nonceInfo)).slice(0, 12);

  // RFC 8188 plaintext + final-record delimiter 0x02
  const plaintext = enc.encode(JSON.stringify(payloadObj));
  const padded = concatBytes(plaintext, new Uint8Array([2]));

  const cekKey = await crypto.subtle.importKey('raw', cekBytes, { name: 'AES-GCM' }, false, ['encrypt']);
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonceBytes }, cekKey, padded),
  );

  // RFC 8188 header: salt(16) || rs(4 BE) || idlen(1=65) || as_public(65)
  const header = new Uint8Array(16 + 4 + 1 + 65);
  header.set(salt, 0);
  const rsView = new DataView(header.buffer);
  rsView.setUint32(16, 4096, false);
  header[20] = 65;
  header.set(asPublicBytes, 21);

  return concatBytes(header, ciphertext);
}

async function sendWebPush(subscription, payloadObj, env) {
  const body = await encryptWebPushPayload(subscription, payloadObj);
  const jwt = await buildVapidJwt(
    subscription.endpoint,
    env.VAPID_PRIVATE_JWK,
    env.VAPID_SUBJECT || 'mailto:jainshenick@gmail.com',
  );
  const res = await fetch(subscription.endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Encoding': 'aes128gcm',
      'TTL': '86400',
      'Urgency': 'high',
      'Authorization': `vapid t=${jwt}, k=${env.VAPID_PUBLIC_KEY}`,
    },
    body,
  });
  return { status: res.status, ok: res.ok, text: res.ok ? '' : await res.text().catch(() => '') };
}

// --- IST Quota Scheduling Helpers ---

function getIstParts(date) {
  const shifted = new Date(date.getTime() + IST_OFFSET_MS);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
  };
}

function istWallTimeToUtc(year, month, day, hour, minute) {
  return new Date(Date.UTC(year, month - 1, day, hour, minute, 0, 0) - IST_OFFSET_MS);
}

function clampDay(year, month, day) {
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return Math.min(day, lastDay);
}

function addIstMonths(year, month, delta) {
  const total = year * 12 + (month - 1) + delta;
  return { year: Math.floor(total / 12), month: (total % 12) + 1 };
}

function formatIstLabel(date) {
  const p = getIstParts(date);
  const h12 = p.hour % 12 === 0 ? 12 : p.hour % 12;
  const ampm = p.hour >= 12 ? 'PM' : 'AM';
  const min = String(p.minute).padStart(2, '0');
  const mon = MONTH_NAMES[p.month - 1].slice(0, 3);
  return `${p.day} ${mon} ${p.year}, ${h12}:${min} ${ampm} IST`;
}

export function nextOpeningForRule(rule, now) {
  const c = rule.cadence;
  if (c.kind === 'monthly') {
    const ist = getIstParts(now);
    let year = ist.year;
    let month = ist.month;
    let opensAt = istWallTimeToUtc(year, month, clampDay(year, month, c.day), c.hour, c.minute);
    if (opensAt.getTime() <= now.getTime()) {
      const next = addIstMonths(year, month, 1);
      year = next.year;
      month = next.month;
      opensAt = istWallTimeToUtc(year, month, clampDay(year, month, c.day), c.hour, c.minute);
    }
    const target = addIstMonths(year, month, c.monthsAhead);
    return {
      opensAt,
      forLabel: `${MONTH_NAMES[target.month - 1]} ${target.year}`,
      occurrenceKey: `${rule.id}-${year}-${String(month).padStart(2, '0')}`,
    };
  }
  const opensAt = istWallTimeToUtc(c.year, c.month, c.day, c.hour, c.minute);
  return {
    opensAt,
    forLabel: c.forLabel,
    occurrenceKey: `${rule.id}-${c.year}-${String(c.month).padStart(2, '0')}-${String(c.day).padStart(2, '0')}`,
  };
}

/**
 * Returns quota alerts due right now for a 15-minute cron tick:
 * - "24h" window: opens in (23h45m, 24h00m]
 * - "15m" window: opens in (0m, 15m]
 */
export function dueQuotaAlerts(now) {
  const due = [];
  for (const rule of QUOTA_RULES) {
    const next = nextOpeningForRule(rule, now);
    const msUntil = next.opensAt.getTime() - now.getTime();
    if (msUntil <= 0) continue;
    const minUntil = msUntil / 60000;
    if (minUntil > 1425 && minUntil <= 1440) {
      due.push({ rule, ...next, window: '24h', leadMinutes: 1440 });
    } else if (minUntil > 45 && minUntil <= 60) {
      due.push({ rule, ...next, window: '1h', leadMinutes: 60 });
    } else if (minUntil > 0 && minUntil <= 15) {
      due.push({ rule, ...next, window: '15m', leadMinutes: 15 });
    }
  }
  return due;
}

// --- Validation ---

function validateSubscription(sub) {
  if (!sub || typeof sub !== 'object') return 'Missing subscription object';
  if (typeof sub.endpoint !== 'string' || !sub.endpoint.startsWith('https://')) {
    return 'Subscription endpoint must be an https:// URL';
  }
  if (!sub.keys || typeof sub.keys.p256dh !== 'string' || typeof sub.keys.auth !== 'string') {
    return 'Subscription keys.p256dh and keys.auth are required';
  }
  try {
    const p256 = fromBase64Url(sub.keys.p256dh);
    const auth = fromBase64Url(sub.keys.auth);
    if (p256.length !== 65 || p256[0] !== 0x04) return 'Invalid p256dh key length';
    if (auth.length !== 16) return 'Invalid auth key length';
  } catch {
    return 'Malformed base64url subscription keys';
  }
  return null;
}

function sanitizeTempleIds(raw) {
  if (!Array.isArray(raw)) return [];
  const clean = [];
  const seen = new Set();
  for (const id of raw) {
    if (typeof id === 'string' && /^[a-z0-9-]{2,40}$/.test(id) && !seen.has(id)) {
      seen.add(id);
      clean.push(id);
      if (clean.length >= MAX_TEMPLE_IDS) break;
    }
  }
  return clean;
}

export function sanitizeLeadMinutes(raw) {
  if (!Array.isArray(raw)) return DEFAULT_LEAD_MINUTES;
  const allowed = raw.filter((n) => n === 1440 || n === 60 || n === 15);
  return allowed.length > 0 ? [...new Set(allowed)] : DEFAULT_LEAD_MINUTES;
}

// --- Worker Entrypoint ---

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    const url = new URL(request.url);

    if (request.method === 'GET' && url.pathname === '/health') {
      return jsonResponse(request, {
        ok: true,
        service: 'darshancalendar-push',
        vapidPublicKey: env.VAPID_PUBLIC_KEY || null,
      });
    }

    if (request.method === 'POST' && url.pathname === '/subscribe') {
      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse(request, { ok: false, error: 'Invalid JSON body' }, 400);
      }
      const err = validateSubscription(body?.subscription);
      if (err) return jsonResponse(request, { ok: false, error: err }, 400);

      const templeIds = sanitizeTempleIds(body.templeIds);
      if (templeIds.length === 0) {
        return jsonResponse(request, { ok: false, error: 'Select at least one shrine' }, 400);
      }
      const leadMinutes = sanitizeLeadMinutes(body.leadMinutes);
      const id = (await sha256Hex(body.subscription.endpoint)).slice(0, 32);
      const record = {
        subscription: {
          endpoint: body.subscription.endpoint,
          keys: {
            p256dh: body.subscription.keys.p256dh,
            auth: body.subscription.keys.auth,
          },
        },
        templeIds,
        leadMinutes,
        updatedAt: new Date().toISOString(),
      };
      await env.DARSHAN_PUSH_KV.put(`sub:${id}`, JSON.stringify(record), {
        expirationTtl: SUB_TTL_SECONDS,
      });
      return jsonResponse(request, { ok: true, id, templeIds, leadMinutes });
    }

    if (request.method === 'POST' && url.pathname === '/unsubscribe') {
      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse(request, { ok: false, error: 'Invalid JSON body' }, 400);
      }
      const endpoint = body?.endpoint || body?.subscription?.endpoint;
      if (typeof endpoint !== 'string' || !endpoint.startsWith('https://')) {
        return jsonResponse(request, { ok: false, error: 'Missing https:// endpoint' }, 400);
      }
      const id = (await sha256Hex(endpoint)).slice(0, 32);
      await env.DARSHAN_PUSH_KV.delete(`sub:${id}`);
      return jsonResponse(request, { ok: true, id });
    }

    if (request.method === 'POST' && url.pathname === '/test') {
      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse(request, { ok: false, error: 'Invalid JSON body' }, 400);
      }
      const err = validateSubscription(body?.subscription);
      if (err) return jsonResponse(request, { ok: false, error: err }, 400);

      const payload = {
        title: 'Darshan Slot alerts active',
        body: "Darshan Slot alerts active! You'll be reminded 24h & 15m before your chosen IST quotas open.",
        url: 'https://darshanslot.vercel.app',
        tag: 'darshancalendar-test',
      };
      const result = await sendWebPush(body.subscription, payload, env);
      if (!result.ok) {
        return jsonResponse(
          request,
          { ok: false, error: `Push service returned HTTP ${result.status}`, status: result.status },
          result.status === 404 || result.status === 410 ? 410 : 502,
        );
      }
      return jsonResponse(request, { ok: true, status: result.status });
    }

    return jsonResponse(request, { ok: false, error: 'Not found' }, 404);
  },

  async scheduled(event, env, ctx) {
    const now = new Date(event?.scheduledTime || Date.now());
    const alerts = dueQuotaAlerts(now);
    if (alerts.length === 0) return;

    // Collect all subscribers (paginated KV list)
    let cursor = undefined;
    const subKeys = [];
    do {
      const list = await env.DARSHAN_PUSH_KV.list({ prefix: 'sub:', cursor });
      for (const k of list.keys) subKeys.push(k.name);
      cursor = list.list_complete ? undefined : list.cursor;
    } while (cursor);

    if (subKeys.length === 0) return;

    const tasks = [];
    for (const keyName of subKeys) {
      const subHash = keyName.slice(4);
      const raw = await env.DARSHAN_PUSH_KV.get(keyName);
      if (!raw) continue;
      let record;
      try {
        record = JSON.parse(raw);
      } catch {
        continue;
      }

      const templeSet = new Set(record.templeIds || []);
      const leadSet = new Set(record.leadMinutes || DEFAULT_LEAD_MINUTES);

      for (const alert of alerts) {
        if (!templeSet.has(alert.rule.templeId)) continue;
        if (!leadSet.has(alert.leadMinutes)) continue;

        const dedupeKey = `sent:${alert.occurrenceKey}:${alert.window}:${subHash}`;
        const alreadySent = await env.DARSHAN_PUSH_KV.get(dedupeKey);
        if (alreadySent) continue;

        const whenText = alert.window === '24h' ? 'in 24 hours' : alert.window === '1h' ? 'in 1 hour' : 'in 15 minutes';
        const payload = {
          title: `${alert.rule.templeName}: ${alert.rule.title} opens ${whenText}`,
          body: `${TRUST_WORDS[alert.rule.trust] || TRUST_WORDS.expected} ${formatIstLabel(alert.opensAt)} · For ${alert.forLabel}. Tap to open official portal.`,
          url: alert.rule.officialUrl,
          templeId: alert.rule.templeId,
          tag: `quota-${alert.occurrenceKey}-${alert.window}`,
        };

        tasks.push(
          sendWebPush(record.subscription, payload, env)
            .then(async (res) => {
              if (res.ok) {
                await env.DARSHAN_PUSH_KV.put(dedupeKey, '1', { expirationTtl: SENT_TTL_SECONDS });
              } else if (res.status === 404 || res.status === 410) {
                await env.DARSHAN_PUSH_KV.delete(keyName);
              }
            })
            .catch(() => undefined),
        );
      }
    }

    if (ctx && typeof ctx.waitUntil === 'function') {
      ctx.waitUntil(Promise.allSettled(tasks));
    } else {
      await Promise.allSettled(tasks);
    }
  },
};
