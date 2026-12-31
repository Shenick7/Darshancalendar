import { getTemple } from '../data/temples'
import { displayTempleName, type I18nProps } from '../i18n'
import { KIND_KEY } from '../lib/bookingIcs'
import { bookingTimeLabel } from '../lib/bookingLabels'
import { daysUntil, dueSoon } from '../lib/bookings'
import { useBookings } from '../lib/useBookings'

/** A quiet line at the top of Home and My Yatra when a booking is today or tomorrow. */
export function BookingDueBanner({ now, showLink = true, locale, t }: { now: Date; showLink?: boolean } & I18nProps) {
  const [bookings] = useBookings()
  const soon = dueSoon(bookings, now)
  if (soon.length === 0) return null
  return (
    <aside className="bk-due" aria-label={t('bkUpcoming')}>
      <ul>
        {soon.slice(0, 3).map((booking) => {
          const temple = getTemple(booking.templeId)
          if (!temple) return null
          const name = displayTempleName(locale, temple).short
          const kind = t(KIND_KEY[booking.kind])
          const time = bookingTimeLabel(booking, locale)
          const today = daysUntil(booking, now) === 0
          const key = today ? (time ? 'bkDueTodayAt' : 'bkDueToday') : time ? 'bkDueTomorrowAt' : 'bkDueTomorrow'
          return <li key={booking.id}>{t(key, { name, kind, time })}</li>
        })}
      </ul>
      {showLink ? (
        <a href="#/yatra" className="bk-due-link">
          {t('bkDueOpen')}
        </a>
      ) : null}
    </aside>
  )
}
