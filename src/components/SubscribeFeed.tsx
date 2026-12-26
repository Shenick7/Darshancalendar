import { useState } from 'react'
import { feedPath, feedUrl, googleSubscribeUrl, webcalUrl } from '../lib/site'
import type { Locale, Translator } from '../i18n'

/**
 * Subscribe once: the calendar app keeps re-reading the feed, so when a date is
 * corrected on Darshan Slot the phone's calendar updates by itself.
 */
export function SubscribeFeed({ t, locale }: { t: Translator; locale: Locale }) {
  const [copied, setCopied] = useState(false)
  const path = feedPath('tirumala', locale)

  const copyLink = () => {
    if (!navigator.clipboard?.writeText) return
    void navigator.clipboard.writeText(feedUrl(path)).then(() => {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2500)
    })
  }

  return (
    <section className="panel feed-panel" aria-labelledby="feed-title">
      <p className="brand-kicker">{t('feedKicker')}</p>
      <h2 className="section-title compact" id="feed-title">
        {t('feedTitle')}
      </h2>
      <p className="muted">{t('feedBody')}</p>
      <div className="row">
        <a className="btn saffron" href={googleSubscribeUrl(path)} target="_blank" rel="noreferrer">
          {t('addGoogleCalendar')}
        </a>
        <a className="btn secondary" href={webcalUrl(path)}>
          {t('feedApple')}
        </a>
        <button className="btn secondary" type="button" onClick={copyLink}>
          {copied ? t('linkCopied') : t('feedCopy')}
        </button>
      </div>
      <p className="note">{t('feedNote')}</p>
    </section>
  )
}
