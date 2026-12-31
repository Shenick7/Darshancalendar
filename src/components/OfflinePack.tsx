import { useState } from 'react'
import { TEMPLES, getTemple } from '../data/temples'
import { displayTempleName, intlTag, type I18nProps, type Locale } from '../i18n'
import { formatIstDateTime } from '../lib/ist'
import { splitBookings } from '../lib/bookings'
import { useBookings } from '../lib/useBookings'
import { useOfflinePacks, useOnline } from '../lib/useOfflinePacks'
import {
  STALE_PACK_DAYS,
  browserDeps,
  offlineSupported,
  packAgeDays,
  removeAllPacks,
  removePack,
  savePack,
} from '../lib/offlinePack'
import type { Temple } from '../types'
import '../styles/offline-pack.css'

function savedLabel(savedAt: string, locale: Locale): string {
  return formatIstDateTime(new Date(savedAt), intlTag(locale))
}

type Status = 'idle' | 'saving' | 'error' | 'removed'

/** "Save for offline" on the Visit tab of a temple sheet. */
export function OfflinePackCard({ temple, now, locale, t }: { temple: Temple; now: Date } & I18nProps) {
  const store = useOfflinePacks()
  const online = useOnline()
  const [bookings] = useBookings()
  const [status, setStatus] = useState<Status>('idle')
  const pack = store.packs[temple.id]
  const supported = offlineSupported()
  const titleId = `op-title-${temple.id}`
  const upcoming = splitBookings(
    bookings.filter((b) => b.templeId === temple.id),
    now,
  ).upcoming.length
  const age = pack ? packAgeDays(pack.savedAt, now) : 0

  const save = async () => {
    setStatus('saving')
    try {
      await savePack(browserDeps(), temple.id, locale)
      setStatus('idle')
    } catch {
      setStatus('error')
    }
  }
  const remove = async () => {
    try {
      await removePack(browserDeps(), temple.id)
      setStatus('removed')
    } catch {
      setStatus('error')
    }
  }

  return (
    <section className="offline-pack" aria-labelledby={titleId}>
      <h3 className="section-title compact" id={titleId}>
        <span aria-hidden="true">📥 </span>
        {t('opTitle')}
      </h3>
      <p className="muted small">{t('opIntro')}</p>
      {!supported ? (
        <p className="note">{t('opUnsupported')}</p>
      ) : (
        <>
          {pack ? (
            <div className="op-saved">
              <p className="op-saved-line">
                <span aria-hidden="true">✓ </span>
                {t('opSavedOn', { date: savedLabel(pack.savedAt, locale) })}
              </p>
              {age >= STALE_PACK_DAYS ? <p className="op-stale">{t('opStale', { n: age })}</p> : null}
              <p className="muted small">{t('opMayBeOld')}</p>
            </div>
          ) : null}
          <p className="muted small">{t('opBookings', { n: upcoming })}</p>
          <div className="row">
            <button
              type="button"
              className={pack ? 'btn secondary' : 'btn'}
              onClick={() => void save()}
              disabled={status === 'saving' || !online}
              aria-describedby={!online ? `${titleId}-offline` : undefined}
            >
              {status === 'saving' ? t('opSaving') : pack ? t('opRefresh') : t('opSave')}
            </button>
            {pack ? (
              <button type="button" className="btn secondary" onClick={() => void remove()} disabled={status === 'saving'}>
                {t('opRemove')}
              </button>
            ) : null}
          </div>
          {!online ? (
            <p className="muted small" id={`${titleId}-offline`}>
              {t('opNeedsOnline')}
            </p>
          ) : null}
          <p className="op-status" role="status" aria-live="polite">
            {status === 'error' ? t('opFailed') : status === 'removed' && !pack ? t('opRemoved') : ''}
          </p>
        </>
      )}
      <p className="op-emergency">
        <a href="tel:112">{t('haEmergency')}</a>
      </p>
    </section>
  )
}

/** Top of a temple sheet while offline: which copy is showing and how old it is. */
export function OfflineSheetNote({ temple, now, locale, t }: { temple: Temple; now: Date } & I18nProps) {
  const store = useOfflinePacks()
  const online = useOnline()
  if (online) return null
  const pack = store.packs[temple.id]
  if (!pack) {
    return (
      <p className="note offline-note" role="status">
        {t('opNotSavedOffline')}
      </p>
    )
  }
  const age = packAgeDays(pack.savedAt, now)
  return (
    <p className="note offline-note op-banner" role="status">
      <strong>{t('opOfflineBanner', { date: savedLabel(pack.savedAt, locale) })}</strong>
      {age >= STALE_PACK_DAYS ? <> {t('opStale', { n: age })}</> : null}
    </p>
  )
}

/** Shown beside anything worked out from the clock, so an offline reading is never taken as live. */
export function OfflineComputedNote({ t }: Pick<I18nProps, 't'>) {
  const online = useOnline()
  if (online) return null
  return <p className="muted small op-computed">{t('opComputedOffline')}</p>
}

/** My Yatra: every temple saved on this phone, with remove buttons. */
export function SavedPacksList({ now, onOpenTemple, locale, t }: { now: Date; onOpenTemple: (id: string) => void } & I18nProps) {
  const store = useOfflinePacks()
  const [error, setError] = useState(false)
  const ids = Object.keys(store.packs)
    .filter((id) => getTemple(id))
    .sort((a, b) => TEMPLES.findIndex((x) => x.id === a) - TEMPLES.findIndex((x) => x.id === b))
  if (ids.length === 0) return null
  const remove = (id?: string) => {
    setError(false)
    const deps = browserDeps()
    void (id ? removePack(deps, id) : removeAllPacks(deps)).catch(() => setError(true))
  }
  return (
    <section className="panel offline-packs" aria-labelledby="op-list-title">
      <h2 className="section-title compact" id="op-list-title">
        <span aria-hidden="true">📥 </span>
        {t('opListTitle')}
      </h2>
      <p className="muted small">{t('opMayBeOld')}</p>
      <ul className="op-list">
        {ids.map((id) => {
          const temple = getTemple(id)!
          const pack = store.packs[id]
          const age = packAgeDays(pack.savedAt, now)
          return (
            <li key={id}>
              <div>
                <strong>{displayTempleName(locale, temple).name}</strong>
                <span className="muted small op-when">
                  {t('opSavedOn', { date: savedLabel(pack.savedAt, locale) })}
                  {age >= STALE_PACK_DAYS ? ` ${t('opStale', { n: age })}` : ''}
                </span>
              </div>
              <div className="row">
                <button type="button" className="btn secondary" onClick={() => onOpenTemple(id)}>
                  {t('opOpen')}
                </button>
                <button
                  type="button"
                  className="btn secondary"
                  onClick={() => remove(id)}
                  aria-label={t('opRemoveNamed', { name: displayTempleName(locale, temple).short })}
                >
                  {t('opRemove')}
                </button>
              </div>
            </li>
          )
        })}
      </ul>
      {ids.length > 1 ? (
        <button type="button" className="btn secondary" onClick={() => remove()}>
          {t('opRemoveAll')}
        </button>
      ) : null}
      <p className="op-status" role="status" aria-live="polite">
        {error ? t('opFailed') : ''}
      </p>
    </section>
  )
}
