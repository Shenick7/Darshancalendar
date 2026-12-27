import { useEffect, useRef, useState } from 'react'
import { formatIstDateTime, formatIstTime } from '../lib/ist'
import { displayTempleName, intlTag, localizeForLabel, localizeSource, quotaTitle, type I18nProps } from '../i18n'
import { getTemple } from '../data/temples'
import { trustFromSourceKind } from '../lib/trust'
import { SourceLink } from './SourceLink'
import {
  RELEASE_CHECKLIST,
  checklistKey,
  formatClockCountdown,
  readChecklist,
  releasePhase,
  toggleChecklist,
} from '../lib/morning'
import type { UpcomingQuota } from '../types'

const CHECKLIST_KEYS: Record<string, 'checkLogin' | 'checkPilgrims' | 'checkDates' | 'checkPayment' | 'checkPhone' | 'checkOfficial'> = {
  login: 'checkLogin',
  pilgrims: 'checkPilgrims',
  dates: 'checkDates',
  payment: 'checkPayment',
  phone: 'checkPhone',
  official: 'checkOfficial',
}

function nativeQuota(locale: I18nProps['locale'], quota: UpcomingQuota) {
  const temple = getTemple(quota.templeId)
  return {
    temple: temple ? displayTempleName(locale, temple).short : quota.templeName,
    title: quotaTitle(locale, quota.ruleId) ?? quota.title,
  }
}

function storage(): Storage | undefined {
  try {
    return window.localStorage
  } catch {
    return undefined
  }
}

/** A banner shown from 24 hours before an opening, which opens release-day mode. */
export function ReleaseBanner({ quota, now, onOpen, locale, t }: { quota: UpcomingQuota; now: Date; onOpen: () => void } & I18nProps) {
  const msLeft = quota.opensAt.getTime() - now.getTime()
  const kind = trustFromSourceKind(quota.sourceKind).kind
  const native = nativeQuota(locale, quota)
  return (
    <section className="release-banner" aria-label={t('relBannerAria')}>
      <div>
        <strong>
          {msLeft > 0 ? t('relOpeningSoon') : t('relOpenNow')}: {native.temple} — {native.title}
        </strong>
        {locale !== 'en' ? (
          <small className="orig-name">
            {quota.templeName} — {quota.title}
          </small>
        ) : null}
        <p>
          {msLeft > 0
            ? t(
                kind === 'confirmed'
                  ? 'relBannerSoonConfirmed'
                  : kind === 'reported'
                    ? 'relBannerSoonReported'
                    : 'relBannerSoonExpected',
                { time: formatIstTime(quota.opensAt, intlTag(locale)), left: formatClockCountdown(msLeft) },
              )
            : t(
                kind === 'confirmed'
                  ? 'relBannerOpenConfirmed'
                  : kind === 'reported'
                    ? 'relBannerOpenReported'
                    : 'relBannerOpenExpected',
              )}
        </p>
      </div>
      <button className="btn" type="button" onClick={onOpen}>
        {t('releaseDayMode')}
      </button>
    </section>
  )
}

/** Full-screen countdown and checklist for the minutes before a quota opens. */
export function ReleaseDayMode({ quota, now, onClose, locale, t }: { quota: UpcomingQuota; now: Date; onClose: () => void } & I18nProps) {
  const key = checklistKey(quota)
  const [done, setDone] = useState<string[]>(() => readChecklist(key, storage()))
  const closeRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseRef.current()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      previouslyFocused?.focus()
    }
  }, [])

  const toggle = (id: string) => {
    const next = toggleChecklist(done, id)
    setDone(next)
    try {
      storage()?.setItem(key, JSON.stringify(next))
    } catch {
      /* private mode */
    }
  }

  const msLeft = quota.opensAt.getTime() - now.getTime()
  const phase = releasePhase(msLeft)
  const kind = trustFromSourceKind(quota.sourceKind).kind
  const native = nativeQuota(locale, quota)
  const basis = t(
    kind === 'confirmed' ? 'relBasisConfirmed' : kind === 'reported' ? 'relBasisReported' : 'relBasisExpected',
  )

  return (
    <div className="release-mode" role="dialog" aria-modal="true" aria-labelledby="release-title">
      <div className="release-inner">
        <button ref={closeRef} className="btn secondary release-close" type="button" onClick={onClose}>
          {t('close')}
        </button>
        <p className="brand-kicker">{t('releaseDayMode')}</p>
        <h2 id="release-title">
          {native.temple} — {native.title}
        </h2>
        {locale !== 'en' ? (
          <p className="orig-name">
            {quota.templeName} — {quota.title}
          </p>
        ) : null}
        <p className="muted">
          {t(
            kind === 'confirmed' ? 'relForConfirmed' : kind === 'reported' ? 'relForReported' : 'relForExpected',
            {
              label: localizeForLabel(locale, quota.forLabel),
              date: formatIstDateTime(quota.opensAt, intlTag(locale)),
            },
          )}
        </p>

        <div className={`release-clock release-${phase}`} aria-live="off">
          {phase === 'open'
            ? t(kind === 'confirmed' ? 'relClockConfirmed' : kind === 'reported' ? 'relClockReported' : 'relClockExpected')
            : formatClockCountdown(msLeft)}
        </div>
        <p className="release-hint" aria-live="polite">
          {phase === 'early' ? t('relHintEarly') : null}
          {phase === 'final-hour' ? t('relHintFinal') : null}
          {phase === 'open' ? t('relHintOpen') : null}
        </p>

        <a className="btn saffron release-go" href={quota.officialUrl} target="_blank" rel="noreferrer">
          {t('relOpenDomain', { domain: quota.officialDomain })}
        </a>

        <fieldset className="release-checklist">
          <legend>
            {t('relReady', { done: done.length, total: RELEASE_CHECKLIST.length })}
          </legend>
          {RELEASE_CHECKLIST.map((item) => (
            <label key={item.id} className="release-item">
              <input type="checkbox" checked={done.includes(item.id)} onChange={() => toggle(item.id)} />
              <span>{t(CHECKLIST_KEYS[item.id] ?? 'checkOfficial')}</span>
            </label>
          ))}
        </fieldset>

        <p className="note">
          {quota.source
            ? t('relNote', { basis, source: localizeSource(locale, quota.source), domain: quota.officialDomain })
            : t('relNoteNoSource', { basis, domain: quota.officialDomain })}
          <SourceLink url={quota.sourceUrl} t={t} />
        </p>
      </div>
    </div>
  )
}
