import { useMemo, useState } from 'react'
import { CIRCUITS } from '../data/circuits'
import { TEMPLES } from '../data/temples'
import { bookFirst, circuitStops } from '../lib/circuits'
import { formatIstDateTime } from '../lib/ist'
import { MAX_STOPS, type PilgrimageInput, type PilgrimageStop } from '../lib/pilgrimage'
import { displayTempleName, quotaTitle, type I18nProps } from '../i18n'
import { TempleSketch } from './TempleSketch'

const byId = new Map(TEMPLES.map((temple) => [temple.id, temple]))

interface Props extends I18nProps {
  input: PilgrimageInput
  minDate: string
  now: Date
  onUse: (stops: PilgrimageStop[]) => void
}

export function CircuitCards({ input, minDate, now, onUse, locale, t }: Props) {
  const [start, setStart] = useState('')
  const circuits = useMemo(() => CIRCUITS.filter((c) => c.templeIds.length <= MAX_STOPS && c.templeIds.every((id) => byId.has(id))), [])

  return (
    <div className="circuits">
      <h3 className="circuits-title">{t('ccTitle')}</h3>
      <p className="muted small">{t('ccIntro')}</p>
      <label className="field circuits-start">
        <span>{t('ccStart')}</span>
        <input type="date" min={minDate} value={start} onChange={(event) => setStart(event.target.value)} />
      </label>
      <ul className="circuit-list">
        {circuits.map((circuit) => {
          const temples = circuit.templeIds.map((id) => byId.get(id)!)
          const stops = start ? circuitStops(circuit, start) : []
          const first = start ? bookFirst({ ...input, stops }, TEMPLES, now) : null
          const firstTemple = first ? byId.get(first.templeId) : undefined
          return (
            <li key={circuit.id} className="circuit-card">
              <div className="circuit-sketches" aria-hidden="true">
                {temples.map((temple) => (
                  <TempleSketch key={temple.id} templeId={temple.id} />
                ))}
              </div>
              <p className="circuit-route">
                <strong>{temples.map((temple) => displayTempleName(locale, temple).short).join(' → ')}</strong>
              </p>
              <p className="muted small">{t('ccDays', { n: temples.length })}</p>
              {start ? (
                <p className="small circuit-first">
                  {first && firstTemple
                    ? t('ccBookFirst', {
                        quota: quotaTitle(locale, first.ruleId) ?? first.title,
                        temple: displayTempleName(locale, firstTemple).short,
                        time: formatIstDateTime(first.opensAt),
                      })
                    : t('ccNoDated')}
                </p>
              ) : null}
              <button className="btn secondary" type="button" disabled={!start} onClick={() => onUse(stops)}>
                {t('ccUse')}
              </button>
            </li>
          )
        })}
      </ul>
      {input.stops.length > 0 ? <p className="muted small">{t('ccReplaces')}</p> : null}
    </div>
  )
}
