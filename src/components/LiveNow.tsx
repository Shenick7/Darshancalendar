import { useEffect, useState } from 'react'
import { liveStreamFor, LIVE_STATUS_TEMPLES } from '../data/liveStreams'
import { intlTag, type I18nProps } from '../i18n'
import { isTtdLive, ttdLiveView, TTD_BULLETIN_LIST_URL, TTD_HOME_URL, type TtdLive } from '../lib/live'
import type { Temple } from '../types'
import '../styles/live-now.css'
import { dateFormat } from '../lib/dateFormat'

type Load = { state: 'loading' } | { state: 'error' } | { state: 'ok'; data: TtdLive }

function timeLabel(date: Date, tag: string): string {
  return dateFormat(tag, { numberingSystem: 'latn', timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hourCycle: 'h12' }).format(date)
}

function dayLabel(day: string, tag: string): string {
  return dateFormat(tag, { numberingSystem: 'latn', timeZone: 'UTC', day: 'numeric', month: 'short' }).format(new Date(`${day}T00:00:00Z`))
}

/** Reads /api/live/tirumala (a Cloudflare Pages Function that reads TTD's own pages). */
function useTtdLive(enabled: boolean): Load {
  const [load, setLoad] = useState<Load>({ state: 'loading' })
  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    fetch('/api/live/tirumala', { signal: controller.signal, headers: { Accept: 'application/json' } })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((json: unknown) => setLoad(isTtdLive(json) ? { state: 'ok', data: json } : { state: 'error' }))
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === 'AbortError')) setLoad({ state: 'error' })
      })
    return () => controller.abort()
  }, [enabled])
  return load
}

function TtdStatus({ now, locale, t }: { now: Date } & I18nProps) {
  const load = useTtdLive(true)
  const tag = intlTag(locale)
  const links = (
    <p className="live-links">
      <a href={TTD_HOME_URL} target="_blank" rel="noopener noreferrer">
        {t('lnOpenCounter')} <span aria-hidden="true">↗</span>
      </a>
      <a href={TTD_BULLETIN_LIST_URL} target="_blank" rel="noopener noreferrer">
        {t('lnOpenBulletin')} <span aria-hidden="true">↗</span>
      </a>
    </p>
  )

  if (load.state === 'loading') {
    return (
      <div className="live-status" aria-busy="true">
        <p className="muted small">{t('lnLoading')}</p>
      </div>
    )
  }

  const view = ttdLiveView(load.state === 'ok' ? load.data : null, now)
  if (!view.readAt || (!view.tokens && view.bulletinState === 'none')) {
    return (
      <div className="live-status">
        <p className="muted small">{t('lnUnavailable')}</p>
        {links}
      </div>
    )
  }

  return (
    <div className="live-status">
      {view.tokens ? (
        <div className="live-row">
          <h4>{t('lnTokensHead')}</h4>
          <p className="live-figure">
            {t('lnTokens', { day: dayLabel(view.tokens.forDate, tag), slot: view.tokens.runningSlot, n: String(view.tokens.balance) })}
          </p>
          <p className="muted small">{t('lnTokensNote')}</p>
        </div>
      ) : null}
      {view.bulletinState === 'today' && view.bulletin ? (
        <div className="live-row">
          <h4>{t('lnQueueHead')}</h4>
          <ul className="live-figures">
            {view.bulletin.compartments !== null ? <li>{t('lnCompartments', { n: String(view.bulletin.compartments) })}</li> : null}
            {view.bulletin.hours !== null ? <li>{t('lnHours', { n: String(view.bulletin.hours) })}</li> : null}
          </ul>
          {view.bulletin.publishedAt ? <p className="muted small">{t('lnBulletinAt', { time: timeLabel(new Date(view.bulletin.publishedAt), tag) })}</p> : null}
        </div>
      ) : null}
      {view.bulletinState === 'not-yet' ? <p className="muted small">{t('lnBulletinNotYet')}</p> : null}
      <p className="muted small live-read">{t('lnReadAt', { time: timeLabel(view.readAt, tag) })}</p>
      {links}
    </div>
  )
}

/**
 * "Live now": only what a trust publishes live on its own pages (today: TTD's token counter
 * and daily queue bulletin) and the trust's own live darshan stream. Temples with neither
 * show nothing.
 */
export function LiveNow({ temple, now, locale, t }: { temple: Temple; now: Date } & I18nProps) {
  const stream = liveStreamFor(temple.id)
  const hasStatus = (LIVE_STATUS_TEMPLES as readonly string[]).includes(temple.id)
  if (!stream && !hasStatus) return null
  const titleId = `live-title-${temple.id}`
  return (
    <section className="live-now" aria-labelledby={titleId}>
      <h3 className="section-title compact" id={titleId}>
        <span className="live-dot" aria-hidden="true" />
        {t('lnTitle')}
      </h3>
      {hasStatus ? (
        <>
          <p className="muted small">{t('lnIntro')}</p>
          <TtdStatus now={now} locale={locale} t={t} />
        </>
      ) : null}
      {stream ? (
        <div className="live-stream">
          {hasStatus ? <h4>{t('lnWatchHead')}</h4> : null}
          <a className="btn secondary" href={stream.url} target="_blank" rel="noopener noreferrer">
            <span className="btn-icon" aria-hidden="true">{stream.kind === 'audio' ? '♪' : '▶'}</span>
            {stream.kind === 'audio' ? t('lnListen') : t('lnWatch')}
          </a>
          <p className="muted small">{t('lnStreamBy', { by: stream.by })}</p>
        </div>
      ) : null}
    </section>
  )
}
