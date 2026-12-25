import type { TempleTradition, UpcomingQuota } from '../types'
import { getIstParts } from '../lib/ist'

const MOTIF_LABEL: Record<TempleTradition, string> = {
  vishnu: 'Vaishnava tilak emblem',
  shiva: 'Trishul emblem',
  devi: 'Shakti lotus emblem',
  krishna: 'Krishna flute and plume emblem',
  sikh: 'Khanda emblem',
  sai: 'Shirdi lamp emblem',
  ayyappa: 'Ayyappa diya emblem',
  ganesha: 'Ganesha arch emblem',
  rama: 'Rama bow emblem',
}

export function TraditionMotif({ tradition }: { tradition: TempleTradition }) {
  return (
    <span className="motif" title={MOTIF_LABEL[tradition]} aria-hidden="true">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {tradition === 'vishnu' && (
          <>
            <path d="M6 5v9c0 3 2.5 5 6 5s6-2 6-5V5" />
            <path d="M12 6v10" />
            <circle cx="12" cy="11" r="1.4" fill="currentColor" stroke="none" />
          </>
        )}
        {tradition === 'shiva' && (
          <>
            <path d="M12 3v18" />
            <path d="M6 6v3c0 3 2.5 4.5 6 4.5S18 12 18 9V6" />
            <path d="M9 17h6" />
          </>
        )}
        {tradition === 'devi' && (
          <>
            <path d="M12 4c2.5 3.5 3.5 6.5 3.5 9.5A3.5 3.5 0 0 1 12 17a3.5 3.5 0 0 1-3.5-3.5C8.5 10.5 9.5 7.5 12 4Z" />
            <path d="M5 13c2.5 0 5 1.5 7 4 2-2.5 4.5-4 7-4-1 3.8-3.5 6-7 6s-6-2.2-7-6Z" />
          </>
        )}
        {tradition === 'krishna' && (
          <>
            <path d="M12 4c4 1.5 6 5 4.5 9-1.2 3-4.5 4.5-4.5 7" />
            <ellipse cx="12" cy="9.5" rx="2.4" ry="3.2" />
            <circle cx="12" cy="9.5" r="1" fill="currentColor" stroke="none" />
          </>
        )}
        {tradition === 'sikh' && (
          <>
            <path d="M12 3v18" />
            <circle cx="12" cy="11" r="4.2" />
            <path d="M6 6c-1.5 4-1 9.5 3 13M18 6c1.5 4 1 9.5-3 13" />
          </>
        )}
        {tradition === 'sai' && (
          <>
            <path d="M12 4c2 2.4 3 4.2 3 6a3 3 0 1 1-6 0c0-1.8 1-3.6 3-6Z" />
            <path d="M5 15h14l-2 4H7l-2-4Z" />
          </>
        )}
        {tradition === 'ayyappa' && (
          <>
            <path d="M12 4l6 10H6l6-10Z" />
            <path d="M5 18h14" />
            <circle cx="12" cy="11.5" r="1.4" fill="currentColor" stroke="none" />
          </>
        )}
        {tradition === 'ganesha' && (
          <>
            <path d="M7 10a5 5 0 0 1 10 0c0 3-2 4.5-3.5 5.5-.8.6-1 1.5-.3 2.3.7.7 2 .6 2.8-.2" />
            <circle cx="12" cy="10" r="1.4" fill="currentColor" stroke="none" />
          </>
        )}
        {tradition === 'rama' && (
          <>
            <path d="M7 5c5 2.5 5 11.5 0 14" />
            <path d="M7 5v14" />
            <path d="M7 12h11" />
            <path d="M15 9.5 18 12l-3 2.5" />
          </>
        )}
      </svg>
    </span>
  )
}

const TTD_STOPS = [
  { day: 19, label: '19th', short: 'Arjitha e-Dip' },
  { day: 22, label: '22nd', short: 'Kalyanam & Virtual' },
  { day: 23, label: '23rd', short: 'Angapradakshinam · SRIVANI · Senior quota' },
  { day: 24, label: '24th', short: '₹300 SED & Rooms' },
]

export function TtdTimelineBar({ quotas, now }: { quotas: UpcomingQuota[]; now: Date }) {
  const nextQuota = quotas[0]
  if (!nextQuota) return null
  const nextParts = getIstParts(nextQuota.opensAt)
  const nextDay = nextParts.day
  const nowParts = getIstParts(now)
  const sameReleaseMonth = nowParts.year === nextParts.year && nowParts.month === nextParts.month

  return (
    <div className="ttd-timeline" aria-label="Tirumala monthly 19th to 24th quota timeline">
      <div className="ttd-timeline-head">
        <strong>TTD 19th–24th IST cycle</strong>
        <span className="muted">Next window for {nextQuota.forLabel}</span>
      </div>
      <ol className="ttd-stops">
        {TTD_STOPS.map((stop) => {
          const isNext = stop.day === nextDay
          const isPassed = sameReleaseMonth && stop.day < nextDay
          const state = isNext ? 'next' : isPassed ? 'passed' : 'upcoming'
          return (
            <li key={stop.day} className={`ttd-stop ${state}`}>
              <span className="ttd-stop-dot" aria-hidden="true" />
              <strong>{stop.label}</strong>
              <span>{stop.short}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
