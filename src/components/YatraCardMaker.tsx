import { useId, useState } from 'react'
import type { Temple } from '../types'
import { quotaTitle, type I18nProps } from '../i18n'
import type { YatraCardModel } from '../lib/yatraCard'

function todayIst(now: Date, days = 0): string {
  const shifted = new Date(now.getTime() + 330 * 60_000 + days * 86_400_000)
  return shifted.toISOString().slice(0, 10)
}

function Counter({ label, value, onChange, min = 0 }: { label: string; value: number; onChange: (next: number) => void; min?: number }) {
  const id = useId()
  return (
    <div className="yc-count">
      <label htmlFor={id}>{label}</label>
      <div className="yc-stepper">
        <button type="button" className="btn secondary" aria-label={`${label} −`} onClick={() => onChange(Math.max(min, value - 1))}>
          −
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={20}
          value={value}
          onChange={(event) => onChange(Math.min(20, Math.max(min, Number(event.target.value) || 0)))}
        />
        <button type="button" className="btn secondary" aria-label={`${label} +`} onClick={() => onChange(Math.min(20, value + 1))}>
          +
        </button>
      </div>
    </div>
  )
}

/**
 * "Make our Yatra card": pick the day and who is going, get one image for the
 * family WhatsApp group. The drawing code loads only when it is used.
 */
export function YatraCardMaker({ temple, now, locale, t }: { temple: Temple; now: Date } & I18nProps) {
  const dateId = useId()
  const focusId = useId()
  const datedRules = temple.quotas.filter((rule) => rule.status === 'expected' && rule.cadence.kind !== 'fixed')
  const [focusRuleId, setFocusRuleId] = useState('')
  const [visitDate, setVisitDate] = useState(() => todayIst(now, 30))
  const [adults, setAdults] = useState(2)
  const [seniors, setSeniors] = useState(0)
  const [children, setChildren] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [card, setCard] = useState<{ file: File; dataUrl: string; model: YatraCardModel } | null>(null)

  const minDate = todayIst(now)
  const total = adults + seniors + children

  const make = async () => {
    setError('')
    setNotice('')
    if (!visitDate || visitDate < minDate) {
      setError(t('yatraPickFuture'))
      return
    }
    if (total < 1) {
      setError(t('yatraPickPeople'))
      return
    }
    setBusy(true)
    try {
      const lib = await import('../lib/yatraCard')
      const model = lib.buildYatraCardModel({ temple, visitDate, group: { adults, seniors, children }, locale, t, now: new Date(), focusRuleId: focusRuleId || undefined })
      const rendered = await lib.renderYatraCard(model)
      setCard({ ...rendered, model })
    } catch {
      setError(t('yatraFailed'))
    } finally {
      setBusy(false)
    }
  }

  const share = async () => {
    if (!card) return
    try {
      const lib = await import('../lib/yatraCard')
      const outcome = await lib.shareYatraCard(card.file, card.model)
      if (outcome === 'downloaded') setNotice(t('yatraSaved'))
    } catch {
      setError(t('yatraFailed'))
    }
  }

  return (
    <details className="yatra-maker">
      <summary>
        <span aria-hidden="true">🪔</span> {t('yatraMakeTitle')}
      </summary>
      <p className="muted small">{t('yatraIntro')}</p>
      <div className="yc-form">
        <div className="yc-date">
          <label htmlFor={dateId}>{t('yatraDateLabel')}</label>
          <input
            id={dateId}
            type="date"
            min={minDate}
            value={visitDate}
            onChange={(event) => {
              setVisitDate(event.target.value)
              setCard(null)
            }}
          />
        </div>
        {datedRules.length > 1 ? (
          <div className="yc-date">
            <label htmlFor={focusId}>{t('yatraFocusLabel')}</label>
            <select
              id={focusId}
              value={focusRuleId}
              onChange={(event) => {
                setFocusRuleId(event.target.value)
                setCard(null)
              }}
            >
              <option value="">{t('yatraFocusAny')}</option>
              {datedRules.map((rule) => (
                <option key={rule.id} value={rule.id}>
                  {quotaTitle(locale, rule.id) ?? rule.title}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        <Counter label={t('yatraAdults')} value={adults} onChange={(n) => (setAdults(n), setCard(null))} />
        <Counter label={t('yatraSeniors')} value={seniors} onChange={(n) => (setSeniors(n), setCard(null))} />
        <Counter label={t('yatraChildren')} value={children} onChange={(n) => (setChildren(n), setCard(null))} />
      </div>
      <div className="row">
        <button className="btn" type="button" onClick={make} disabled={busy}>
          {busy ? t('yatraMaking') : card ? t('yatraRemake') : t('yatraMake')}
        </button>
        {card ? (
          <button className="btn secondary" type="button" onClick={share}>
            {t('yatraShare')}
          </button>
        ) : null}
      </div>
      {error ? (
        <p className="yc-error" role="alert">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p className="muted small" role="status">
          {notice}
        </p>
      ) : null}
      {card ? <img className="yc-preview" src={card.dataUrl} width={540} height={675} alt={t('yatraPreviewAlt', { name: card.model.temple, date: card.model.date })} /> : null}
    </details>
  )
}
