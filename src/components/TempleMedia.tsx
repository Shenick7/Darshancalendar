import { useState } from 'react'
import type { Translator } from '../i18n'
import { TEMPLE_MEDIA, chantFor } from '../data/media'
import { commonsPage, commonsSrcSet, commonsThumb, licenceLabel, licenceUrl } from '../lib/media'
import { readSoundChoice, writeSoundChoice } from '../lib/soundChoice'

/**
 * Temple photos (exteriors only) with a visible credit line, then the chant's credit and a
 * remembered choice between the chant and the bell. Returns null for a temple with no photo
 * so the drawn sketch stays in its place.
 */
export function TemplePhotos({ templeId, name, t }: { templeId: string; name: string; t: Translator }) {
  const media = TEMPLE_MEDIA[templeId]
  if (!media?.photos.length) return null
  return (
    <div className={`temple-photos${media.photos.length > 1 ? ' two' : ''}`}>
      {media.photos.map((p, i) => (
        <figure className="temple-photo" key={p.file}>
          <img
            src={commonsThumb(p, 500)}
            srcSet={commonsSrcSet(p)}
            sizes={media.photos.length > 1 ? '(max-width: 640px) 50vw, 280px' : '(max-width: 640px) 100vw, 560px'}
            width={500}
            height={333}
            loading="lazy"
            decoding="async"
            alt={media.photos.length > 1 ? t('photoAltMany', { name, n: i + 1 }) : t('photoAlt', { name })}
          />
          <figcaption>
            {t('photoCredit', { author: p.author })} ·{' '}
            <a href={licenceUrl(p)} target="_blank" rel="noopener noreferrer license">
              {licenceLabel(p)}
            </a>{' '}
            ·{' '}
            <a href={commonsPage(p)} target="_blank" rel="noopener noreferrer">
              Wikimedia Commons
            </a>
          </figcaption>
        </figure>
      ))}
    </div>
  )
}

export function ChantCredit({ templeId, t }: { templeId: string; t: Translator }) {
  const chant = chantFor(templeId)
  const [choice, setChoice] = useState(readSoundChoice)
  if (!chant) return null
  return (
    <div className="chant-credit">
      <p className="muted small">
        {t('chantCredit', { title: chant.title, author: chant.author })} ·{' '}
        <a href={licenceUrl(chant)} target="_blank" rel="noopener noreferrer license">
          {licenceLabel(chant)}
        </a>{' '}
        ·{' '}
        <a href={commonsPage(chant)} target="_blank" rel="noopener noreferrer">
          Wikimedia Commons
        </a>
        . {chant.templeRecording ? t('chantAtTemple') : t('chantGeneral')}
      </p>
      <label className="sound-choice">
        <input
          type="checkbox"
          checked={choice === 'bell'}
          onChange={(e) => {
            const next = e.target.checked ? 'bell' : 'chant'
            writeSoundChoice(next)
            setChoice(next)
          }}
        />{' '}
        {t('soundUseBell')}
      </label>
      <p className="muted small">
        <a href="/credits/">{t('mediaCreditsLink')}</a>
      </p>
    </div>
  )
}
