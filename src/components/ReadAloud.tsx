import { useCallback, useEffect, useRef, useState } from 'react'
import type { Translator } from '../i18n'
import { chunkText, pickVoice, speechSupported, type ReadPart } from '../lib/readAloud'

type Mode = 'idle' | 'playing' | 'paused'

function useVoices(): SpeechSynthesisVoice[] {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => (speechSupported() ? window.speechSynthesis.getVoices() : []))
  useEffect(() => {
    if (!speechSupported()) return
    const synth = window.speechSynthesis
    const update = () => setVoices(synth.getVoices())
    update()
    synth.addEventListener?.('voiceschanged', update)
    return () => synth.removeEventListener?.('voiceschanged', update)
  }, [])
  return voices
}

/**
 * A Read aloud button with pause and stop. Never starts by itself. Hidden when the browser
 * has no on-device voice for the language, so nobody gets a button that does nothing.
 */
export function ReadAloud({
  getParts,
  lang,
  label,
  t,
}: {
  /** Called on press, so live lines (such as Open now) are read as they stand then. */
  getParts: () => ReadPart[]
  /** BCP 47 tag of the text, such as "hi-IN". */
  lang: string
  label: string
  t: Translator
}) {
  const voices = useVoices()
  const voice = pickVoice(voices, lang)
  const [mode, setMode] = useState<Mode>('idle')
  const [current, setCurrent] = useState('')
  const ours = useRef(false)

  const stop = useCallback(() => {
    if (!speechSupported()) return
    if (ours.current) window.speechSynthesis.cancel()
    ours.current = false
    setMode('idle')
    setCurrent('')
  }, [])

  // Stop when the panel closes, the tab changes or the temple changes.
  useEffect(() => () => {
    if (ours.current && speechSupported()) window.speechSynthesis.cancel()
    ours.current = false
  }, [])

  if (!speechSupported() || !voice) return null

  const play = () => {
    const synth = window.speechSynthesis
    synth.cancel()
    const pieces = getParts().flatMap((part) => chunkText(part.text).map((text) => ({ label: part.label, text })))
    if (!pieces.length) return
    ours.current = true
    setMode('playing')
    pieces.forEach((piece, index) => {
      const u = new window.SpeechSynthesisUtterance(piece.text)
      u.voice = voice
      u.lang = voice.lang
      u.rate = 0.95
      u.onstart = () => setCurrent(piece.label)
      if (index === pieces.length - 1) {
        u.onend = () => {
          ours.current = false
          setMode('idle')
          setCurrent('')
        }
      }
      u.onerror = (event) => {
        // "interrupted" and "canceled" come from our own Stop or a new Play.
        if (event.error === 'interrupted' || event.error === 'canceled') return
        ours.current = false
        setMode('idle')
        setCurrent('')
      }
      synth.speak(u)
    })
  }

  return (
    <div className="read-aloud" role="group" aria-label={label}>
      <div className="row">
        {mode === 'idle' ? (
          <button type="button" className="btn secondary" onClick={play}>
            <span className="btn-icon" aria-hidden="true">🔊</span>
            {label}
          </button>
        ) : (
          <>
            {mode === 'playing' ? (
              <button
                type="button"
                className="btn secondary"
                onClick={() => {
                  window.speechSynthesis.pause()
                  setMode('paused')
                }}
              >
                {t('raPause')}
              </button>
            ) : (
              <button
                type="button"
                className="btn secondary"
                onClick={() => {
                  window.speechSynthesis.resume()
                  setMode('playing')
                }}
              >
                {t('raResume')}
              </button>
            )}
            <button type="button" className="btn secondary" onClick={stop}>
              {t('raStop')}
            </button>
          </>
        )}
      </div>
      <p className="muted small" aria-live="polite">
        {mode !== 'idle' && current ? t('raReading', { part: current }) : t('raVoiceNote')}
      </p>
    </div>
  )
}
