import { useState } from 'react'
import { TEMPLES } from '../data/temples'
import { displayTempleName, type I18nProps } from '../i18n'
import { MAX_STOPS, todayIso } from '../lib/pilgrimage'
import { addToTrip, readTrip, TRIP_CHANGED_EVENT, TRIP_STORAGE_KEY, type AddResult } from '../lib/tripStore'
import { hashForView } from '../lib/views'
import type { Temple } from '../types'

/** On a temple's Visit tab: add this temple to the trip planned in My Yatra. Stays on this device. */
export function TripAddCard({ temple, now, locale, t }: { temple: Temple; now: Date } & I18nProps) {
  const [date, setDate] = useState('')
  const [result, setResult] = useState<AddResult | 'error' | null>(null)
  const name = displayTempleName(locale, temple).short

  const add = () => {
    if (!date) return
    try {
      const next = addToTrip(readTrip(TEMPLES), temple.id, date, TEMPLES)
      if (next.result === 'added') {
        window.localStorage.setItem(TRIP_STORAGE_KEY, JSON.stringify(next.input))
        window.dispatchEvent(new Event(TRIP_CHANGED_EVENT))
      }
      setResult(next.result)
    } catch {
      setResult('error')
    }
  }

  return (
    <section className="panel tool-panel trip-add" aria-labelledby={`trip-add-${temple.id}`}>
      <h3 className="section-title compact" id={`trip-add-${temple.id}`}>
        {t('tripAddTitle')}
      </h3>
      <p className="muted">{t('tripAddHint', { name, n: MAX_STOPS })}</p>
      <div className="planner-form">
        <label className="field">
          <span>{t('pilVisitDate')}</span>
          <input type="date" min={todayIso(now)} value={date} onChange={(event) => setDate(event.target.value)} />
        </label>
        <button className="btn" type="button" onClick={add} disabled={!date}>
          {t('tripAddButton')}
        </button>
      </div>
      <p role="status" className="muted">
        {result === 'added'
          ? t('tripAdded')
          : result === 'already'
            ? t('tripAlready')
            : result === 'full'
              ? t('tripFull', { n: MAX_STOPS })
              : result === 'error'
                ? t('tripAddError')
                : ''}
      </p>
      <p>
        <a href={hashForView('yatra')}>{t('tripOpen')}</a>
      </p>
    </section>
  )
}
