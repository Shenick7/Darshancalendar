import { useEffect, useState } from 'react'
import { TEMPLES } from '../data/temples'
import { displayTempleName, intlTag, type I18nProps } from '../i18n'
import { JOURNAL_KEY, journalSummary, parseJournal, toggleVisit, type Journal } from '../lib/journal'
import { TempleSketch } from './TempleSketch'
import { dateFormat } from '../lib/dateFormat'

function todayIst(now: Date): string {
  return new Date(now.getTime() + 330 * 60_000).toISOString().slice(0, 10)
}

/**
 * "My darshan journal": tick the temples you have visited and collect a drawn stamp
 * for each. Kept only in this browser; nothing is sent anywhere.
 */
export function DarshanJournal({ locale, t }: I18nProps) {
  const [open, setOpen] = useState(false)
  const [journal, setJournal] = useState<Journal>(() => {
    try {
      return parseJournal(window.localStorage.getItem(JOURNAL_KEY), TEMPLES)
    } catch {
      return {}
    }
  })
  const [notice, setNotice] = useState('')

  useEffect(() => {
    try {
      window.localStorage.setItem(JOURNAL_KEY, JSON.stringify(journal))
    } catch {
      /* private mode: keep it for this visit only */
    }
  }, [journal])

  const summary = journalSummary(journal, TEMPLES)
  const tag = intlTag(locale)
  const dateLabel = (iso: string) => {
    const [y, m, d] = iso.split('-').map(Number)
    return dateFormat(tag, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)))
  }

  const share = async () => {
    setNotice('')
    try {
      const { shareJournal } = await import('../lib/journalCard')
      const outcome = await shareJournal(journal, TEMPLES, locale, t)
      if (outcome === 'downloaded') setNotice(t('jnSaved'))
    } catch {
      /* nothing to add: the page keeps working */
    }
  }

  return (
    <section className="panel journal" id="journal" aria-labelledby="journal-title">
      <h2 className="section-title" id="journal-title">
        {t('jnTitle')}
      </h2>
      <p className="muted">{t('jnIntro')}</p>
      <p className="journal-count">
        <strong>{t('jnCount', { n: summary.visited, total: summary.total })}</strong>
        <span> · {t('jnJyoti', { n: summary.jyotirlingas, total: summary.jyotirlingaTotal })}</span>
      </p>
      {!open ? (
        <button className="btn secondary" type="button" onClick={() => setOpen(true)}>
          {t('jnOpen')}
        </button>
      ) : (
        <>
          {summary.visited === 0 ? <p className="muted small">{t('jnEmpty')}</p> : null}
          <ul className="journal-grid">
            {TEMPLES.map((temple) => {
              const names = displayTempleName(locale, temple)
              const visited = journal[temple.id]
              return (
                <li key={temple.id}>
                  <button
                    type="button"
                    className={`stamp${visited ? ' stamp-on' : ''}`}
                    aria-pressed={Boolean(visited)}
                    aria-label={t('jnMark', { name: names.short })}
                    onClick={() => setJournal((current) => toggleVisit(current, temple.id, todayIst(new Date())))}
                  >
                    <TempleSketch templeId={temple.id} className="stamp-sketch" />
                    <strong>{names.short}</strong>
                    <span className="small">{visited ? t('jnVisitedOn', { date: dateLabel(visited) }) : names.place}</span>
                  </button>
                </li>
              )
            })}
          </ul>
          {summary.visited > 0 ? (
            <div className="row">
              <button className="btn" type="button" onClick={share}>
                {t('jnShare')}
              </button>
            </div>
          ) : null}
          {notice ? (
            <p className="muted small" role="status">
              {notice}
            </p>
          ) : null}
        </>
      )}
    </section>
  )
}
