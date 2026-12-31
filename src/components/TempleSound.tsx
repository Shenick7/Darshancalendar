import { useEffect, useRef, useState } from 'react'
import type { Translator } from '../i18n'
import { chantAudioSrc, templeChantFor } from '../data/templeChants'

/**
 * Tap to play this temple's own chant. Never plays by itself. The files stay
 * unloaded until the tap (preload="none"). Loops until paused, and stops when
 * the temple sheet closes or another temple opens. Golden Temple has no clip,
 * so this renders nothing there.
 */
export function TempleSound({ templeId, t }: { templeId: string; t: Translator }) {
  const chant = templeChantFor(templeId)
  const src = chantAudioSrc(templeId)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const audio = audioRef.current
    const stop = (updateUi: boolean) => {
      if (!audio) return
      audio.pause()
      audio.currentTime = 0
      if (updateUi) setPlaying(false)
    }
    const onLeave = () => stop(true)
    window.addEventListener('pagehide', onLeave)
    return () => {
      window.removeEventListener('pagehide', onLeave)
      stop(false)
    }
  }, [templeId])

  if (!chant || !src) return null

  const toggle = () => {
    const audio = audioRef.current
    if (!audio) return
    if (!audio.paused) {
      audio.pause()
      setPlaying(false)
      return
    }
    void audio.play().then(
      () => setPlaying(true),
      () => setPlaying(false),
    )
  }

  return (
    <div className="temple-chant">
      <button
        type="button"
        className="btn secondary temple-sound"
        aria-pressed={playing}
        onClick={toggle}
      >
        <span aria-hidden="true">{playing ? '❚❚' : '▶'}</span> {playing ? t('chantPause') : t('chantPlay')}
      </button>
      <audio ref={audioRef} preload="none" loop playsInline>
        <source src={src.webm} type='audio/webm; codecs="opus"' />
        <source src={src.m4a} type="audio/mp4" />
      </audio>
      <p className="chant-native" lang={chant.lang}>
        {chant.chantNative}
      </p>
      <p className="chant-roman">{chant.chant}</p>
      <p className="muted small chant-note">{t('chantNote')}</p>
    </div>
  )
}
