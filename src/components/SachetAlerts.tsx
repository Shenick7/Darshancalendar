import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { intlTag, type I18nProps } from '../i18n'
import {
  SACHET_PORTAL_URL,
  SACHET_SOURCE_LABEL,
  alertsForTemple,
  fetchSachet,
  formatAlertTime,
  templesWithAlerts,
  type SachetAlert,
  type SachetLoad,
} from '../lib/sachet'
import { SachetContext, useSachet } from '../lib/sachetLoad'
import { templeDistrictFor } from '../data/templeDistricts'
import { TEMPLES } from '../data/temples'
import type { Temple } from '../types'
import '../styles/sachet-alerts.css'

export function SachetProvider({ children }: { children: ReactNode }) {
  const [load, setLoad] = useState<SachetLoad>({ state: 'loading' })
  useEffect(() => {
    const controller = new AbortController()
    fetchSachet(controller.signal)
      .then((result) => setLoad(result))
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === 'AbortError')) setLoad({ state: 'unavailable' })
      })
    return () => controller.abort()
  }, [])
  return <SachetContext.Provider value={load}>{children}</SachetContext.Provider>
}

function severityKey(severity: string | null): string {
  return (severity ?? 'unknown').toLowerCase().replace(/[^a-z]+/g, '')
}

function freshnessLabel(stale: boolean, t: I18nProps['t']): string {
  return stale ? t('saStale') : t('saFresh')
}

function FeedMeta({
  stale,
  fetchedAtIST,
  fetchedAtUTC,
  readAt,
  locale,
  t,
}: {
  stale: boolean
  fetchedAtIST: string | null
  fetchedAtUTC: string | null
  readAt: Date
  locale: I18nProps['locale']
  t: I18nProps['t']
}) {
  const tag = intlTag(locale)
  const fetched = fetchedAtIST || formatAlertTime(fetchedAtUTC, tag) || formatAlertTime(readAt.toISOString(), tag)
  return (
    <p className="sachet-meta muted small">
      {t('saSource', { source: SACHET_SOURCE_LABEL })}
      {' · '}
      {t('saFetched', { time: fetched ?? t('saNoTime') })}
      {' '}
      <span className="sachet-fresh" data-stale={stale ? 'true' : 'false'}>
        {freshnessLabel(stale, t)}
      </span>
    </p>
  )
}

function AlertItem({ alert, locale, t }: { alert: SachetAlert; locale: I18nProps['locale']; t: I18nProps['t'] }) {
  const tag = intlTag(locale)
  const issued = formatAlertTime(alert.issuedAt, tag)
  const expires = formatAlertTime(alert.expiresAt, tag)
  const title = alert.headline || alert.event || t('saTitle')
  return (
    <article className="sachet-alert" data-severity={severityKey(alert.severity)}>
      <p className="sachet-kicker">
        <span className="sachet-dot" aria-hidden="true" />
        {t('saTitle')}
      </p>
      <h3>{title}</h3>
      {alert.event && alert.event !== title ? <p>{t('saEvent', { event: alert.event })}</p> : null}
      {alert.severity ? <p>{t('saSeverity', { level: alert.severity })}</p> : null}
      {alert.area ? <p>{t('saArea', { area: alert.area })}</p> : null}
      {alert.instruction ? <p>{t('saInstruction', { text: alert.instruction })}</p> : null}
      <p className="sachet-meta muted small">
        {t('saIssued', { time: issued ?? t('saNoTime') })}
        {' · '}
        {t('saExpires', { time: expires ?? t('saNoTime') })}
      </p>
      {alert.url && /^https:\/\//.test(alert.url) ? (
        <p>
          <a href={alert.url} target="_blank" rel="noopener noreferrer">
            {t('saOpenAlert')} <span aria-hidden="true">↗</span>
          </a>
        </p>
      ) : null}
    </article>
  )
}

export function SachetUnavailable({ t }: Pick<I18nProps, 't'>) {
  return (
    <p className="sachet-unavailable" role="status">
      <a href={SACHET_PORTAL_URL} target="_blank" rel="noopener noreferrer">
        {t('saUnavailable')}
      </a>
    </p>
  )
}

export function SachetHomeSummary({ locale, t, onOpenTemple }: { onOpenTemple: (id: string) => void } & I18nProps) {
  const load = useSachet()
  if (load.state === 'loading') return <div className="sachet-live" aria-live="polite" />
  if (load.state === 'unavailable') {
    return (
      <div className="sachet-live" aria-live="polite">
        <SachetUnavailable t={t} />
      </div>
    )
  }
  const matches = templesWithAlerts(load.feed.alerts)
  if (!matches.length) return <div className="sachet-live" aria-live="polite" />
  return (
    <section className="sachet-home sachet-live" aria-live="polite" aria-labelledby="sachet-home-title">
      <h2 id="sachet-home-title">{t('saHomeTitle')}</h2>
      <p>{t('saHomeSummary', { n: String(matches.length) })}</p>
      <FeedMeta
        stale={load.feed.stale}
        fetchedAtIST={load.feed.fetchedAtIST}
        fetchedAtUTC={load.feed.fetchedAtUTC}
        readAt={load.readAt}
        locale={locale}
        t={t}
      />
      <ul className="sachet-list">
        {matches.map((entry) => {
          const temple = TEMPLES.find((item) => item.id === entry.templeId)
          if (!temple) return null
          return (
            <li key={entry.templeId}>
              <button type="button" className="btn secondary" onClick={() => onOpenTemple(entry.templeId)}>
                {temple.shortName}
              </button>
              <span className="muted small"> {t('saMatchCount', { n: String(entry.alerts.length) })}</span>
            </li>
          )
        })}
      </ul>
      <p>
        <a href={SACHET_PORTAL_URL} target="_blank" rel="noopener noreferrer">
          {t('saOpenSachet')} <span aria-hidden="true">↗</span>
        </a>
      </p>
    </section>
  )
}

export function SachetTempleNotice({ temple, locale, t }: { temple: Temple } & I18nProps) {
  const load = useSachet()
  const mapping = templeDistrictFor(temple.id)
  const matches = useMemo(() => (load.state === 'ok' ? alertsForTemple(load.feed.alerts, temple.id) : []), [load, temple.id])
  if (!mapping) return null
  if (load.state === 'loading') return <div className="sachet-live" aria-live="polite" />
  if (load.state === 'unavailable') {
    return (
      <div className="sachet-live" aria-live="polite">
        <SachetUnavailable t={t} />
      </div>
    )
  }
  if (!matches.length) return <div className="sachet-live" aria-live="polite" />
  return (
    <section className="sachet-live" aria-live="polite" aria-labelledby={`sachet-temple-${temple.id}`}>
      <h3 className="section-title compact" id={`sachet-temple-${temple.id}`}>
        {t('saTitle')}
      </h3>
      <p className="muted small">{t('saTempleIntro', { area: `${mapping.districts[0]}, ${mapping.state}` })}</p>
      <FeedMeta
        stale={load.feed.stale}
        fetchedAtIST={load.feed.fetchedAtIST}
        fetchedAtUTC={load.feed.fetchedAtUTC}
        readAt={load.readAt}
        locale={locale}
        t={t}
      />
      {matches.map((alert) => (
        <AlertItem key={alert.id} alert={alert} locale={locale} t={t} />
      ))}
      <p>
        <a href={SACHET_PORTAL_URL} target="_blank" rel="noopener noreferrer">
          {t('saOpenSachet')} <span aria-hidden="true">↗</span>
        </a>
      </p>
    </section>
  )
}

export function SachetCardFlag({ templeId, t }: { templeId: string; t: I18nProps['t'] }) {
  const load = useSachet()
  if (load.state !== 'ok') return null
  if (!alertsForTemple(load.feed.alerts, templeId).length) return null
  return <span className="sachet-card-flag">{t('saCardBadge')}</span>
}
