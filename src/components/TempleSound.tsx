import { useEffect, useRef, useState } from 'react'
import type { Translator } from '../i18n'
import { playTempleSound } from '../lib/templeSound'
import { commonsMp3, commonsOriginal } from '../lib/media'
import { readSoundChoice, SOUND_CHOICE_EVENT } from '../lib/soundChoice'
import { chantFor } from '../data/media'

interface Playing {
  stop: () => void
}

function canPlayOgg(): boolean {
  if (typeof document === 'undefined') return false
  return document.createElement('audio').canPlayType('audio/ogg; codecs="vorbis"') !== ''
}

/**
 * Tap to hear the temple's chant (a freely licensed Commons recording) or, where there is none
 * or the visitor chose it, the bell made in the browser. Never plays by itself; nothing is
 * downloaded before the tap; stops when the sheet closes or another temple opens.
 */
export function TempleSound({ templeId, t }: { templeId: string; t: Translator }) {
  const [playing, setPlaying] = useState<'chant' | 'bell' | null>(null)
  const handle = useRef<Playing | null>(null)
  const chant = chantFor(templeId)
  const [choice, setChoice] = useState(readSoundChoice)

  useEffect(
    () => () => {
      handle.current?.stop()
      handle.current = null
    },
    [templeId],
  )

  // The choice is made in the Overview tab; keep the button's label in step with it.
  useEffect(() => {
    const onChange = () => setChoice(readSoundChoice())
    window.addEventListener(SOUND_CHOICE_EVENT, onChange)
    return () => window.removeEventListener(SOUND_CHOICE_EVENT, onChange)
  }, [])

  const done = () => {
    handle.current = null
    setPlaying(null)
  }

  const playBell = () => {
    const h = playTempleSound(templeId, done)
    if (h) {
      handle.current = h
      setPlaying('bell')
    }
  }

  const playChant = () => {
    if (!chant) return playBell()
    const sources = canPlayOgg() ? [commonsOriginal(chant), commonsMp3(chant)] : [commonsMp3(chant)]
    const audio = new Audio()
    audio.preload = 'auto'
    let next = 0
    const tryNext = () => {
      if (next >= sources.length) {
        // Commons could not be reached: fall back to the bell rather than stay silent.
        done()
        playBell()
        return
      }
      audio.src = sources[next++]
      // A file that will not load fires 'error', which moves on; only a blocked play stops here.
      audio.play().catch((e: unknown) => {
        if (e instanceof DOMException && e.name === 'NotAllowedError') done()
      })
    }
    audio.addEventListener('ended', done)
    audio.addEventListener('error', tryNext)
    handle.current = {
      stop: () => {
        audio.pause()
        audio.removeAttribute('src')
        audio.load()
      },
    }
    setPlaying('chant')
    tryNext()
  }

  const toggle = () => {
    if (handle.current) {
      handle.current.stop()
      done()
      return
    }
    const current = readSoundChoice()
    setChoice(current)
    if (chant && current === 'chant') playChant()
    else playBell()
  }

  const willChant = Boolean(chant) && choice === 'chant'
  const label = playing
    ? playing === 'chant'
      ? t('chantStop')
      : t('soundStop')
    : willChant
      ? t('chantPlay')
      : t('soundPlay')
  return (
    <button type="button" className="btn secondary temple-sound" aria-pressed={playing !== null} onClick={toggle}>
      <span aria-hidden="true">{playing ? '■' : willChant ? 'ॐ' : '🔔'}</span> {label}
    </button>
  )
}
