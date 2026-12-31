import { useEffect, useId, useState } from 'react'
import type { Temple, UpcomingQuota } from '../types'
import { countdownLabelsFor, quotaTitle, type I18nProps } from '../i18n'
import type { DictKey } from '../i18n/en'
import { formatCountdown } from '../lib/ist'
import { countdownAllowed } from '../lib/trust'
import {
  PRACTICE_COUNTDOWN,
  PRACTICE_STEPS,
  READY_ITEMS,
  parseReady,
  pickQuota,
  practiceSeconds,
  readyKey,
  rehearsalQuotas,
  toggleReady,
  type ReadyItem,
} from '../lib/rehearsal'

const STEP_TEXT: DictKey[] = ['rhStep1', 'rhStep2', 'rhStep3', 'rhStep4', 'rhStep5']

const READY_TEXT: Record<ReadyItem, DictKey> = {
  account: 'rhReadyAccount',
  ids: 'rhReadyIds',
  pay: 'rhReadyPay',
  phone: 'rhReadyPhone',
  agents: 'rhReadyAgents',
}

type Practice =
  | { phase: 'idle' }
  | { phase: 'countdown'; left: number }
  | { phase: 'steps'; step: number; startedAt: number }
  | { phase: 'done'; seconds: number }

function loadReady(templeId: string): ReadyItem[] {
  try {
    return parseReady(window.localStorage.getItem(readyKey(templeId)))
  } catch {
    return []
  }
}

/**
 * "Booking-day rehearsal": what to have ready before a quota opens, and a
 * pretend countdown with the booking steps in words. Nothing is booked and
 * nothing opens on the temple's own site.
 */
export function BookingRehearsal({ temple, quotas, now, locale, t }: { temple: Temple; quotas: UpcomingQuota[]; now: Date } & I18nProps) {
  const selectId = useId()
  const dated = rehearsalQuotas(quotas)
  const [ruleId, setRuleId] = useState('')
  const [ready, setReady] = useState<ReadyItem[]>(() => loadReady(temple.id))
  const [practice, setPractice] = useState<Practice>({ phase: 'idle' })
  const domain = temple.officialDomain

  useEffect(() => {
    if (practice.phase !== 'countdown') return
    const timer = window.setTimeout(() => {
      setPractice(practice.left <= 1 ? { phase: 'steps', step: 1, startedAt: Date.now() } : { phase: 'countdown', left: practice.left - 1 })
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [practice])

  if (dated.length === 0) return null
  const quota = pickQuota(dated, ruleId)
  if (!quota) return null

  const tick = (item: ReadyItem) => {
    const next = toggleReady(ready, item)
    setReady(next)
    try {
      window.localStorage.setItem(readyKey(temple.id), JSON.stringify(next))
    } catch {
      /* private mode: ticks last for this visit only */
    }
  }

  const nextStep = () => {
    if (practice.phase !== 'steps') return
    if (practice.step >= PRACTICE_STEPS) {
      setPractice({ phase: 'done', seconds: practiceSeconds(practice.startedAt, Date.now()) })
    } else {
      setPractice({ ...practice, step: practice.step + 1 })
    }
  }

  const countdown = countdownAllowed(quota.sourceKind)
    ? formatCountdown(quota.opensAt.getTime() - now.getTime(), countdownLabelsFor(t))
    : t('dateNotConfirmed')

  return (
    <details className="yatra-maker rehearsal">
      <summary>
        <span aria-hidden="true">⏱</span> {t('rhTitle')}
      </summary>
      <p className="muted small">{t('rhIntro')}</p>

      {dated.length > 1 ? (
        <div className="yc-date rh-select">
          <label htmlFor={selectId}>{t('rhQuotaLabel')}</label>
          <select id={selectId} value={quota.ruleId} onChange={(event) => setRuleId(event.target.value)}>
            {dated.map((item) => (
              <option key={item.ruleId} value={item.ruleId}>
                {quotaTitle(locale, item.ruleId) ?? item.title}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <p className="rh-quota">
          <strong>{quotaTitle(locale, quota.ruleId) ?? quota.title}</strong>
        </p>
      )}
      <p className="rh-opens">{t('rhOpens', { time: quota.opensAtIstLabel, countdown })}</p>

      <h4 className="rh-head">{t('rhReadyTitle')}</h4>
      <ul className="rh-ready">
        {READY_ITEMS.map((item) => (
          <li key={item}>
            <label>
              <input type="checkbox" checked={ready.includes(item)} onChange={() => tick(item)} />
              <span>{t(READY_TEXT[item], { domain })}</span>
            </label>
          </li>
        ))}
      </ul>
      <p className="muted small" aria-live="polite">
        {t('rhReadyCount', { n: ready.length, total: READY_ITEMS.length })}
      </p>

      <h4 className="rh-head">{t('rhPracticeTitle')}</h4>
      <p className="muted small">{t('rhPracticeIntro')}</p>
      <div className="rh-practice" aria-live="polite">
        {practice.phase === 'idle' ? (
          <button type="button" className="btn" onClick={() => setPractice({ phase: 'countdown', left: PRACTICE_COUNTDOWN })}>
            {t('rhPracticeStart')}
          </button>
        ) : null}
        {practice.phase === 'countdown' ? <p className="rh-count">{t('rhPracticeCount', { n: practice.left })}</p> : null}
        {practice.phase === 'steps' ? (
          <div className="rh-step">
            <p className="muted small">{t('rhStepN', { n: practice.step, total: PRACTICE_STEPS })}</p>
            <p className="rh-step-text">{t(STEP_TEXT[practice.step - 1], { domain })}</p>
            <div className="row">
              <button type="button" className="btn" onClick={nextStep}>
                {t('rhStepDone')}
              </button>
              <button type="button" className="btn secondary" onClick={() => setPractice({ phase: 'idle' })}>
                {t('rhStop')}
              </button>
            </div>
          </div>
        ) : null}
        {practice.phase === 'done' ? (
          <div className="rh-step">
            <p>{t('rhResult', { n: practice.seconds })}</p>
            <button type="button" className="btn secondary" onClick={() => setPractice({ phase: 'countdown', left: PRACTICE_COUNTDOWN })}>
              {t('rhAgain')}
            </button>
          </div>
        ) : null}
      </div>
    </details>
  )
}
