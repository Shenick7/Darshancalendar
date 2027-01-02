import { useMemo, useState } from 'react'
import { DATA_LAST_REVIEWED_LABEL } from '../data/temples'
import { intlTag, quotaTitle, type I18nProps } from '../i18n'
import { formatIstDateTime, formatIstTime } from '../lib/ist'
import { formatClockCountdown } from '../lib/morning'
import {
  isPushSupported,
  needsIosHomeScreenInstall,
  readHourAlertOptIn,
  readSubscribedTempleIds,
  subscribeTemplePush,
  writeHourAlertOptIn,
  leadMinutesForSubscription,
} from '../lib/push'
import { downloadTtdReleaseIcs, ttdReleaseIcsFileName } from '../lib/ttdAlertIcs'
import {
  TTD_BOOKING_URL,
  TTD_NEWS_CHECKED_LABEL,
  TTD_NEWS_URL,
  datedTtdAlerts,
  ttdReleaseAlerts,
  type TtdReleaseAlert,
} from '../lib/ttdAlerts'
import { SourceLink } from './SourceLink'

function statusLabel(alert: TtdReleaseAlert, t: I18nProps['t']): string {
  if (alert.status === 'confirmed') return t('ttdAlertsConfirmed')
  if (alert.status === 'expected') return t('ttdAlertsExpected')
  return t('ttdAlertsUnannounced')
}

function AlertCard({ alert, now, locale, t }: { alert: TtdReleaseAlert; now: Date } & I18nProps) {
  const title = quotaTitle(locale, alert.ruleId) ?? alert.title
  const msLeft = alert.opensAt ? alert.opensAt.getTime() - now.getTime() : null
  return (
    <li className={`ttd-alert-card ttd-alert-${alert.status}`}>
      <p className="ttd-alert-status">{statusLabel(alert, t)}</p>
      <h3>{title}</h3>
      {locale !== 'en' ? <p className="orig-name">{alert.title}</p> : null}
      {alert.status === 'unannounced' || !alert.opensAt ? (
        <p className="ttd-alert-unannounced">{t('ttdAlertsUnannounced')}</p>
      ) : (
        <>
          <p className="ttd-alert-when">
            {formatIstDateTime(alert.opensAt, intlTag(locale))} IST
            {alert.forLabel ? ` · ${t('ttdAlertsFor', { label: alert.forLabel })}` : ''}
          </p>
          {alert.status === 'expected' ? <p className="note">{t('ttdAlertsExpectedNote')}</p> : null}
          <p className="ttd-alert-clock" aria-live="off">
            <span className="muted">{alert.status === 'expected' ? t('ttdAlertsCountdownExpected') : t('ttdAlertsCountdown')}</span>
            <strong>{msLeft !== null && msLeft > 0 ? formatClockCountdown(msLeft) : t('ttdAlertsOpened')}</strong>
          </p>
          {msLeft !== null && msLeft > 0 ? (
            <button
              className="btn saffron"
              type="button"
              onClick={() => downloadTtdReleaseIcs([alert], ttdReleaseIcsFileName(alert))}
            >
              {t('ttdAlertsAddIphone')}
            </button>
          ) : null}
        </>
      )}
      {alert.source ? (
        <p className="source">
          {t('ttdAlertsSource', { source: alert.source })}
          <SourceLink url={alert.sourceUrl} t={t} />
        </p>
      ) : null}
      <a className="btn secondary" href={TTD_BOOKING_URL} target="_blank" rel="noopener noreferrer">
        {t('ttdAlertsOpenPortal')}
      </a>
    </li>
  )
}

export function TtdReleaseAlerts({ now, locale, t }: { now: Date } & I18nProps) {
  const alerts = useMemo(() => ttdReleaseAlerts(now), [now])
  const dated = datedTtdAlerts(alerts).filter((alert) => alert.opensAt && alert.opensAt.getTime() > now.getTime())
  const next = dated[0]
  const [hourOn, setHourOn] = useState(() => readHourAlertOptIn())
  const [busy, setBusy] = useState(false)
  const [pushStatus, setPushStatus] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null)
  const iosNeedsInstall = needsIosHomeScreenInstall()
  const supported = isPushSupported()

  const toggleHour = async () => {
    setBusy(true)
    setPushStatus(null)
    try {
      if (hourOn) {
        writeHourAlertOptIn(false)
        const ids = readSubscribedTempleIds()
        if (ids.length > 0) await subscribeTemplePush(ids, fetch, leadMinutesForSubscription(false))
        setHourOn(false)
        setPushStatus({ tone: 'ok', text: t('ttdAlertsPushOffDone') })
      } else {
        const ids = [...new Set([...readSubscribedTempleIds(), 'tirumala'])]
        writeHourAlertOptIn(true)
        const res = await subscribeTemplePush(ids, fetch, leadMinutesForSubscription(true))
        setHourOn(true)
        setPushStatus({ tone: 'ok', text: t('ttdAlertsPushOnDone', { n: res.templeIds.length }) })
      }
    } catch (err) {
      writeHourAlertOptIn(hourOn)
      setPushStatus({ tone: 'err', text: err instanceof Error ? err.message : t('pushUpdateFail') })
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="panel tool-panel ttd-alerts" id="ttd-alerts" aria-labelledby="ttd-alerts-title">
      <p className="brand-kicker">{t('ttdAlertsKicker')}</p>
      <h2 className="section-title compact" id="ttd-alerts-title">
        {t('ttdAlertsTitle')}
      </h2>
      <p>{t('ttdAlertsIntro')}</p>
      <p className="muted small">
        {t('ttdAlertsChecked', { time: TTD_NEWS_CHECKED_LABEL })}{' '}
        <a href={TTD_NEWS_URL} target="_blank" rel="noopener noreferrer">
          news.tirumala.org
        </a>
      </p>
      <p className="muted small">{t('ttdAlertsReviewed', { date: DATA_LAST_REVIEWED_LABEL })}</p>

      {next?.opensAt ? (
        <div className="ttd-alert-next">
          <p className="brand-kicker">{t('ttdAlertsNext')}</p>
          <p>
            <strong>{quotaTitle(locale, next.ruleId) ?? next.title}</strong>
          </p>
          <p className="muted">
            {statusLabel(next, t)} · {formatIstTime(next.opensAt, intlTag(locale))} IST
          </p>
          <p className="ttd-alert-clock">
            <strong>{formatClockCountdown(next.opensAt.getTime() - now.getTime())}</strong>
          </p>
        </div>
      ) : (
        <p className="note">{t('ttdAlertsNoneDated')}</p>
      )}

      <div className="ttd-alert-push">
        <h3>{t('ttdAlertsPushTitle')}</h3>
        <p className="muted">{t('ttdAlertsPushHelp')}</p>
        {iosNeedsInstall ? (
          <div className="ttd-ios-guide">
            <strong>{t('ttdAlertsIosGuideTitle')}</strong>
            <ol>
              <li>{t('ttdAlertsIosStep1')}</li>
              <li>{t('ttdAlertsIosStep2')}</li>
              <li>{t('ttdAlertsIosStep3')}</li>
            </ol>
          </div>
        ) : null}
        <button className={hourOn ? 'btn secondary' : 'btn saffron'} type="button" disabled={busy || (!supported && !iosNeedsInstall)} onClick={() => void toggleHour()}>
          {busy ? t('pushUpdating') : hourOn ? t('ttdAlertsPushOff') : t('ttdAlertsPushOn')}
        </button>
        {!supported && !iosNeedsInstall ? <p className="muted">{t('pushUnsupported')}</p> : null}
        {pushStatus ? (
          <p className={`push-status ${pushStatus.tone === 'err' ? 'push-status-err' : 'push-status-ok'}`} role="status">
            {pushStatus.text}
          </p>
        ) : null}
      </div>

      {dated.length > 1 ? (
        <button className="btn secondary" type="button" onClick={() => downloadTtdReleaseIcs(dated, 'darshanslot-ttd-release-alerts.ics')}>
          {t('ttdAlertsAddAll', { n: dated.length })}
        </button>
      ) : null}

      <ul className="ttd-alert-list">
        {alerts.map((alert) => (
          <AlertCard key={alert.ruleId} alert={alert} now={now} locale={locale} t={t} />
        ))}
      </ul>
      <p className="muted small">{t('ttdAlertsFoot')}</p>
    </section>
  )
}
