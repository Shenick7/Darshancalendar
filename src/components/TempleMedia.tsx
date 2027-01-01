import type { Translator } from '../i18n'
import { TEMPLE_MEDIA } from '../data/media'
import { commonsPage, commonsSrcSet, commonsThumb, licenceLabel, licenceUrl } from '../lib/media'

/**
 * Temple photos (exteriors only) with a visible credit line. Returns null for a temple
 * with no photo so the drawn sketch stays in its place.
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
            // The first photo sits at the top of the sheet: load it straight away.
            loading={i === 0 ? 'eager' : 'lazy'}
            fetchPriority={i === 0 ? 'high' : 'auto'}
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
