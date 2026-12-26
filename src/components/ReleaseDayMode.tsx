import { useEffect, useRef, useState } from 'react'
import { formatIstTime } from '../lib/ist'
import {
  RELEASE_CHECKLIST,
  checklistKey,
  formatClockCountdown,
  readChecklist,
  releasePhase,
  releaseWording,
  toggleChecklist,
} from '../lib/morning'
import type { UpcomingQuota } from '../types'

function storage(): Storage | undefined {
  try {
    return window.localStorage
  } catch {
    return undefined
  }
}

/** A banner shown from 24 hours before an opening, which opens release-day mode. */
export function ReleaseBanner({ quota, now, onOpen }: { quota: UpcomingQuota; now: Date; onOpen: () => void }) {
  const msLeft = quota.opensAt.getTime() - now.getTime()
  const words = releaseWording(quota.sourceKind)
  return (
    <section className="release-banner" aria-label="Quota opening soon">
      <div>
        <strong>
          {msLeft > 0 ? 'Opening soon' : 'Open now'}: {quota.templeName} — {quota.title}
        </strong>
        <p>
          {msLeft > 0
            ? `${words.lead} at ${formatIstTime(quota.opensAt)} IST · ${formatClockCountdown(msLeft)} left`
            : `${words.lead} to be open now. Check the official site.`}
        </p>
      </div>
      <button className="btn" type="button" onClick={onOpen}>
        Release-day mode
      </button>
    </section>
  )
}

/** Full-screen countdown and checklist for the minutes before a quota opens. */
export function ReleaseDayMode({ quota, now, onClose }: { quota: UpcomingQuota; now: Date; onClose: () => void }) {
  const key = checklistKey(quota)
  const [done, setDone] = useState<string[]>(() => readChecklist(key, storage()))
  const closeRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseRef.current()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      previouslyFocused?.focus()
    }
  }, [])

  const toggle = (id: string) => {
    const next = toggleChecklist(done, id)
    setDone(next)
    try {
      storage()?.setItem(key, JSON.stringify(next))
    } catch {
      /* private mode */
    }
  }

  const msLeft = quota.opensAt.getTime() - now.getTime()
  const phase = releasePhase(msLeft)
  const words = releaseWording(quota.sourceKind)

  return (
    <div className="release-mode" role="dialog" aria-modal="true" aria-labelledby="release-title">
      <div className="release-inner">
        <button ref={closeRef} className="btn secondary release-close" type="button" onClick={onClose}>
          Close
        </button>
        <p className="brand-kicker">Release-day mode</p>
        <h2 id="release-title">
          {quota.templeName} — {quota.title}
        </h2>
        <p className="muted">
          For {quota.forLabel} · {words.inline} {quota.opensAtIstLabel} IST
        </p>

        <div className={`release-clock release-${phase}`} aria-live="off">
          {phase === 'open' ? `${words.lead} to be open` : formatClockCountdown(msLeft)}
        </div>
        <p className="release-hint" aria-live="polite">
          {phase === 'early' ? 'Get the checklist done now, then come back a few minutes before.' : null}
          {phase === 'final-hour' ? 'Under an hour to go. Open the official site and stay signed in.' : null}
          {phase === 'open' ? 'If it isn’t open yet, the trust may have moved the time. Refresh the official site.' : null}
        </p>

        <a className="btn saffron release-go" href={quota.officialUrl} target="_blank" rel="noreferrer">
          Open {quota.officialDomain}
        </a>

        <fieldset className="release-checklist">
          <legend>
            Ready? {done.length} of {RELEASE_CHECKLIST.length}
          </legend>
          {RELEASE_CHECKLIST.map((item) => (
            <label key={item.id} className="release-item">
              <input type="checkbox" checked={done.includes(item.id)} onChange={() => toggle(item.id)} />
              <span>{item.label}</span>
            </label>
          ))}
        </fieldset>

        <p className="note">
          {words.basis}
          {quota.source ? ` (${quota.source})` : ''}. Book only on{' '}
          {quota.officialDomain}; the trust never sells darshan through agents.
        </p>
      </div>
    </div>
  )
}
