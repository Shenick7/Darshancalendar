import { useState } from 'react'
import { FEED_PATHS, feedUrl, googleSubscribeUrl, webcalUrl } from '../lib/site'

/**
 * Subscribe once: the calendar app keeps re-reading the feed, so when a date is
 * corrected on Darshan Slot the phone's calendar updates by itself.
 */
export function SubscribeFeed() {
  const [copied, setCopied] = useState(false)
  const path = FEED_PATHS.tirumala

  const copyLink = () => {
    if (!navigator.clipboard?.writeText) return
    void navigator.clipboard.writeText(feedUrl(path)).then(() => {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2500)
    })
  }

  return (
    <section className="panel feed-panel" aria-labelledby="feed-title">
      <p className="brand-kicker">Subscribe once</p>
      <h2 className="section-title compact" id="feed-title">
        Every Tirumala quota opening, in your calendar
      </h2>
      <p className="muted">
        Add it once. Each month&rsquo;s expected openings for the next six months appear with 1-day and 15-minute alarms, and they
        update by themselves when TTD&rsquo;s notice changes a date.
      </p>
      <div className="row">
        <a className="btn saffron" href={googleSubscribeUrl(path)} target="_blank" rel="noreferrer">
          Add to Google Calendar
        </a>
        <a className="btn secondary" href={webcalUrl(path)}>
          Add to iPhone or Mac
        </a>
        <button className="btn secondary" type="button" onClick={copyLink}>
          {copied ? 'Link copied' : 'Copy calendar link'}
        </button>
      </div>
      <p className="note">
        Google can take up to a day to pick up a change. Dates stay marked &ldquo;Expected&rdquo; until TTD confirms them.
      </p>
    </section>
  )
}
