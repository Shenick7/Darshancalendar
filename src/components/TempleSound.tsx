import { useEffect, useRef, useState } from 'react'
import type { Translator } from '../i18n'
import { playTempleSound, type SoundHandle } from '../lib/templeSound'

/** Tap to hear a temple bell. Never plays by itself; stops when the sheet closes. */
export function TempleSound({ templeId, t }: { templeId: string; t: Translator }) {
  const [playing, setPlaying] = useState(false)
  const handle = useRef<SoundHandle | null>(null)

  useEffect(
    () => () => {
      handle.current?.stop()
      handle.current = null
    },
    [templeId],
  )

  const toggle = () => {
    if (handle.current) {
      handle.current.stop()
      handle.current = null
      return
    }
    const h = playTempleSound(templeId, () => {
      handle.current = null
      setPlaying(false)
    })
    if (h) {
      handle.current = h
      setPlaying(true)
    }
  }

  return (
    <button type="button" className="btn secondary temple-sound" aria-pressed={playing} onClick={toggle}>
      <span aria-hidden="true">{playing ? '■' : '🔔'}</span> {playing ? t('soundStop') : t('soundPlay')}
    </button>
  )
}
