/**
 * Read aloud with the browser's own speech engine (Web Speech API). Free, no account, no server:
 * we only use voices the device reports as local, so the words are not sent anywhere by us or the voice.
 */

export interface ReadPart {
  /** What the status line says while this part is read, such as a section title. */
  label: string
  text: string
}

export interface VoiceLike {
  lang: string
  name: string
  localService: boolean
  default?: boolean
}

export function speechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function'
}

function norm(lang: string): string {
  return lang.replace('_', '-').toLowerCase()
}

/**
 * The best on-device voice for a language tag such as "hi-IN", or undefined when the device has none.
 * Exact match first (hi-IN), then the same language anywhere (hi). English prefers an Indian voice.
 */
export function pickVoice<V extends VoiceLike>(voices: readonly V[], tag: string): V | undefined {
  const local = voices.filter((v) => v.localService)
  const want = norm(tag)
  const primary = want.split('-')[0]
  const exact = local.filter((v) => norm(v.lang) === want)
  if (exact.length) return exact.find((v) => v.default) ?? exact[0]
  const same = local.filter((v) => norm(v.lang).split('-')[0] === primary)
  if (!same.length) return undefined
  if (primary === 'en') {
    for (const region of ['en-in', 'en-gb', 'en-us']) {
      const hit = same.find((v) => norm(v.lang) === region)
      if (hit) return hit
    }
  }
  return same.find((v) => v.default) ?? same[0]
}

/**
 * Short pieces, one sentence or less, so long guides do not stall: some engines stop
 * after about 15 seconds of one utterance. Splits on . ! ? and the Indic danda (।, ॥).
 */
export function chunkText(text: string, max = 200): string[] {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (!clean) return []
  const sentences = clean.match(/[^.!?।॥]+[.!?।॥]+["')\]]*|[^.!?।॥]+$/g) ?? [clean]
  const out: string[] = []
  for (const raw of sentences) {
    let sentence = raw.trim()
    while (sentence.length > max) {
      const cut = Math.max(sentence.lastIndexOf(', ', max), sentence.lastIndexOf('; ', max), sentence.lastIndexOf(' ', max))
      const at = cut > max / 3 ? cut + 1 : max
      out.push(sentence.slice(0, at).trim())
      sentence = sentence.slice(at).trim()
    }
    if (sentence) out.push(sentence)
  }
  return out
}
