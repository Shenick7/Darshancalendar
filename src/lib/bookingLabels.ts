import { intlTag, type Locale } from '../i18n'
import { bookingStart, type Booking } from './bookings'
import { formatIstDate, formatIstTime, istWallTimeToUtc } from './ist'

export function bookingDateLabel(booking: Pick<Booking, 'date'>, locale: Locale): string {
  const [y, m, d] = booking.date.split('-').map(Number)
  return formatIstDate(istWallTimeToUtc(y, m, d, 12, 0), intlTag(locale))
}

export function bookingTimeLabel(booking: Pick<Booking, 'date' | 'time'>, locale: Locale): string {
  return booking.time ? `${formatIstTime(bookingStart(booking), intlTag(locale))} IST` : ''
}

