import { afterEach, describe, expect, it } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { chunkText, pickVoice, type VoiceLike } from '../src/lib/readAloud'
import { guideReadParts } from '../src/lib/guides'
import { overviewReadParts } from '../src/lib/overviewRead'
import { ReadAloud } from '../src/components/ReadAloud'
import { GUIDES } from '../src/data/guides'
import { getTemple } from '../src/data/temples'
import { loadLocale, makeTranslator } from '../src/i18n'

const v = (lang: string, localService = true, name = lang): VoiceLike => ({ lang, localService, name })

describe('picking a voice', () => {
  it('uses only voices on the device, never a network voice', () => {
    expect(pickVoice([v('hi-IN', false)], 'hi-IN')).toBeUndefined()
    expect(pickVoice([v('hi-IN', false), v('hi-IN', true, 'local')], 'hi-IN')?.name).toBe('local')
  })

  it('matches the language exactly first, then the same language in another region', () => {
    expect(pickVoice([v('bn-BD'), v('bn-IN')], 'bn-IN')?.lang).toBe('bn-IN')
    expect(pickVoice([v('bn_BD')], 'bn-IN')?.lang).toBe('bn_BD')
    expect(pickVoice([v('en-US'), v('en-IN')], 'en')?.lang).toBe('en-IN')
  })

  it('finds nothing when the device has no voice for the language, so the button hides', () => {
    expect(pickVoice([v('en-IN'), v('hi-IN')], 'ta-IN')).toBeUndefined()
    expect(pickVoice([], 'kn-IN')).toBeUndefined()
  })
})

describe('splitting text into short pieces', () => {
  it('splits on full stops and the Indic danda', () => {
    expect(chunkText('पहला वाक्य। दूसरा वाक्य। Third one.')).toEqual(['पहला वाक्य।', 'दूसरा वाक्य।', 'Third one.'])
  })

  it('keeps every piece under the limit without losing words', () => {
    const long = Array.from({ length: 80 }, (_, i) => `word${i}`).join(' ')
    const pieces = chunkText(long, 100)
    expect(pieces.every((p) => p.length <= 100)).toBe(true)
    expect(pieces.join(' ')).toBe(long)
  })
})

describe('what is read', () => {
  it('reads every guide section with its heading, and no web addresses', () => {
    for (const guide of GUIDES) {
      const parts = guideReadParts(guide)
      expect(parts.length, guide.templeId).toBe(guide.sections.length)
      for (const part of parts) expect(part.text, guide.templeId).not.toMatch(/https?:\/\//)
    }
  })

  it('reads the overview in the chosen language and skips lines with no translation', async () => {
    await loadLocale('hi')
    const temple = getTemple('kashi')!
    const now = new Date('2027-01-02T00:00:00Z') // 5:30 AM IST, Kashi open
    const en = overviewReadParts(temple, { name: temple.name, place: 'Varanasi' }, now, 'en', makeTranslator('en'))
    expect(en.some((p) => p.text.includes(temple.summary))).toBe(true)
    const hi = overviewReadParts(temple, { name: 'काशी विश्वनाथ', place: 'वाराणसी' }, now, 'hi', makeTranslator('hi'))
    for (const part of hi) expect(part.text, part.label).not.toContain(temple.summary)
    expect(hi.some((p) => p.text.includes('अभी खुला है'))).toBe(true)
  })
})

describe('the Read aloud button', () => {
  const t = makeTranslator('en')
  const g = globalThis as unknown as { window?: unknown }
  afterEach(() => {
    delete g.window
  })
  const render = () =>
    renderToStaticMarkup(createElement(ReadAloud, { getParts: () => [{ label: 'x', text: 'Hello.' }], lang: 'hi-IN', label: 'Read aloud', t }))
  const fakeWindow = (voices: VoiceLike[]) => ({
    speechSynthesis: { getVoices: () => voices, addEventListener() {}, removeEventListener() {}, cancel() {}, speak() {} },
    SpeechSynthesisUtterance: function Utterance() {},
  })

  it('is hidden where the browser has no speech engine', () => {
    expect(render()).toBe('')
  })

  it('is hidden when the device has no voice for the language', () => {
    g.window = fakeWindow([v('en-IN')])
    expect(render()).toBe('')
  })

  it('shows a button that waits for a press (no autoplay)', () => {
    let spoken = 0
    const win = fakeWindow([v('hi-IN')])
    win.speechSynthesis.speak = () => {
      spoken += 1
    }
    g.window = win
    const html = render()
    expect(html).toContain('Read aloud')
    expect(html).toContain('<button')
    expect(spoken).toBe(0)
  })
})
