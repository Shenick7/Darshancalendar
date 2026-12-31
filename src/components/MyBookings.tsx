import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react'
import { TEMPLES, getTemple } from '../data/temples'
import { displayTempleName, intlTag, type DictKey, type I18nProps, type Translator } from '../i18n'
import {
  BOOKING_KINDS,
  NOTE_MAX,
  PEOPLE_MAX,
  REF_MAX,
  daysUntil,
  exportBookings,
  exportFileName,
  importBookings,
  newBookingId,
  personalNumberIn,
  removeBooking,
  splitBookings,
  upsertBooking,
  type Booking,
  type BookingDraft,
} from '../lib/bookings'
import { KIND_KEY, bookingCalendarText, bookingGoogleCalendarUrl, bookingIcsFileName, buildBookingIcs, downloadFile } from '../lib/bookingIcs'
import { bookingDateLabel, bookingTimeLabel } from '../lib/bookingLabels'
import { useBookings } from '../lib/useBookings'
import { TempleSketch } from './TempleSketch'

function emptyDraft(): BookingDraft {
  return { templeId: '', date: '', time: '', kind: 'darshan', ref: '', people: 1, note: '' }
}

function whenLabel(days: number, t: Translator): string {
  if (days === 0) return t('bkToday')
  if (days === 1) return t('bkTomorrow')
  return t('bkInDays', { n: days })
}

type Problem = 'temple' | 'date' | 'aadhaar' | 'phone' | null

function checkDraft(draft: BookingDraft): { problem: Problem; field?: 'ref' | 'note' } {
  if (!draft.templeId) return { problem: 'temple' }
  if (!draft.date) return { problem: 'date' }
  for (const field of ['ref', 'note'] as const) {
    const found = personalNumberIn(draft[field], field)
    if (found) return { problem: found, field }
  }
  return { problem: null }
}

const PROBLEM_KEY = { temple: 'bkErrTemple', date: 'bkErrDate', aadhaar: 'bkErrAadhaar', phone: 'bkErrPhone' } as const

function BookingForm({
  initial,
  onSave,
  onCancel,
  locale,
  t,
}: {
  initial: BookingDraft
  onSave: (draft: BookingDraft) => void
  onCancel: () => void
} & I18nProps) {
  const id = useId()
  const [draft, setDraft] = useState<BookingDraft>(initial)
  const [problem, setProblem] = useState<{ problem: Problem; field?: 'ref' | 'note' }>({ problem: null })
  const firstField = useRef<HTMLSelectElement>(null)
  const sortedTemples = useMemo(
    () =>
      TEMPLES.map((temple) => ({ id: temple.id, label: displayTempleName(locale, temple).short })).sort((a, b) =>
        a.label.localeCompare(b.label, intlTag(locale)),
      ),
    [locale],
  )

  useEffect(() => {
    firstField.current?.focus()
  }, [])

  const set = <K extends keyof BookingDraft>(key: K, value: BookingDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }))
    setProblem({ problem: null })
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const result = checkDraft(draft)
    setProblem(result)
    if (result.problem) {
      const target = result.problem === 'temple' ? `${id}-temple` : result.problem === 'date' ? `${id}-date` : `${id}-${result.field}`
      document.getElementById(target)?.focus()
      return
    }
    onSave({ ...draft, ref: draft.ref.trim(), note: draft.note.trim() })
  }

  const errorId = `${id}-error`
  const invalid = (field: string) =>
    (problem.problem === 'temple' && field === 'temple') ||
    (problem.problem === 'date' && field === 'date') ||
    (problem.field === field && (problem.problem === 'aadhaar' || problem.problem === 'phone'))

  return (
    <form className="bk-form" onSubmit={submit} noValidate>
      <div className="bk-field">
        <label htmlFor={`${id}-temple`}>{t('bkTemple')}</label>
        <select
          ref={firstField}
          id={`${id}-temple`}
          value={draft.templeId}
          onChange={(event) => set('templeId', event.target.value)}
          aria-invalid={invalid('temple') || undefined}
          aria-describedby={invalid('temple') ? errorId : undefined}
        >
          <option value="">{t('bkChooseTemple')}</option>
          {sortedTemples.map((temple) => (
            <option key={temple.id} value={temple.id}>
              {temple.label}
            </option>
          ))}
        </select>
      </div>
      <div className="bk-field">
        <label htmlFor={`${id}-kind`}>{t('bkKind')}</label>
        <select id={`${id}-kind`} value={draft.kind} onChange={(event) => set('kind', event.target.value as BookingDraft['kind'])}>
          {BOOKING_KINDS.map((kind) => (
            <option key={kind} value={kind}>
              {t(KIND_KEY[kind])}
            </option>
          ))}
        </select>
      </div>
      <div className="bk-pair">
        <div className="bk-field">
          <label htmlFor={`${id}-date`}>{t('bkDate')}</label>
          <input
            id={`${id}-date`}
            type="date"
            value={draft.date}
            min="2020-01-01"
            max="2100-12-31"
            onChange={(event) => set('date', event.target.value)}
            aria-invalid={invalid('date') || undefined}
            aria-describedby={invalid('date') ? errorId : undefined}
          />
        </div>
        <div className="bk-field">
          <label htmlFor={`${id}-time`}>{t('bkTime')}</label>
          <input id={`${id}-time`} type="time" value={draft.time} onChange={(event) => set('time', event.target.value)} />
        </div>
      </div>
      <div className="bk-pair">
        <div className="bk-field">
          <label htmlFor={`${id}-ref`}>{t('bkRef')}</label>
          <input
            id={`${id}-ref`}
            type="text"
            inputMode="text"
            autoComplete="off"
            spellCheck={false}
            maxLength={REF_MAX}
            value={draft.ref}
            onChange={(event) => set('ref', event.target.value)}
            aria-invalid={invalid('ref') || undefined}
            aria-describedby={invalid('ref') ? errorId : undefined}
          />
        </div>
        <div className="bk-field bk-people">
          <label htmlFor={`${id}-people`}>{t('bkPeople')}</label>
          <input
            id={`${id}-people`}
            type="number"
            inputMode="numeric"
            min={1}
            max={PEOPLE_MAX}
            value={draft.people}
            onChange={(event) => set('people', Math.min(PEOPLE_MAX, Math.max(1, Number(event.target.value) || 1)))}
          />
        </div>
      </div>
      <div className="bk-field">
        <label htmlFor={`${id}-note`}>{t('bkNote')}</label>
        <textarea
          id={`${id}-note`}
          rows={2}
          maxLength={NOTE_MAX}
          value={draft.note}
          placeholder={t('bkNoteHint')}
          onChange={(event) => set('note', event.target.value)}
          aria-invalid={invalid('note') || undefined}
          aria-describedby={invalid('note') ? errorId : undefined}
        />
      </div>
      {problem.problem ? (
        <p className="bk-error" id={errorId} role="alert">
          {t(PROBLEM_KEY[problem.problem])}
        </p>
      ) : null}
      <div className="row bk-form-actions">
        <button className="btn" type="submit">
          {t('bkSave')}
        </button>
        <button className="btn secondary" type="button" onClick={onCancel}>
          {t('bkCancel')}
        </button>
      </div>
    </form>
  )
}

function BookingCard({
  booking,
  now,
  past,
  onEdit,
  onDelete,
  onOpenTemple,
  locale,
  t,
}: {
  booking: Booking
  now: Date
  past?: boolean
  onEdit: () => void
  onDelete: () => void
  onOpenTemple: (id: string) => void
} & I18nProps) {
  const temple = getTemple(booking.templeId)
  const [confirming, setConfirming] = useState(false)
  const [copied, setCopied] = useState(false)
  if (!temple) return null
  const names = displayTempleName(locale, temple)
  const days = daysUntil(booking, now)
  const text = bookingCalendarText(booking, temple, names.short, t)
  const time = bookingTimeLabel(booking, locale)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(booking.ref)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard blocked: the number is still on screen to read */
    }
  }

  return (
    <li className={`bk-card${past ? ' bk-past' : ''}${!past && days <= 1 ? ' bk-soon' : ''}`}>
      <div className="bk-card-head">
        <TempleSketch templeId={temple.id} className="bk-sketch" />
        <div>
          <h3 className="bk-name">{names.short}</h3>
          <p className="bk-kind">{t(KIND_KEY[booking.kind])}</p>
        </div>
        {!past ? <span className="bk-when">{whenLabel(days, t)}</span> : null}
      </div>
      <p className="bk-date">
        <strong>{bookingDateLabel(booking, locale)}</strong>
        {time ? <span> · {time}</span> : null}
      </p>
      <p className="bk-meta">
        {booking.people === 1 ? t('bkOnePerson') : t('bkPeopleCount', { n: booking.people })}
        {booking.ref ? (
          <>
            {' · '}
            {t('bkRefLabel')}{' '}
            <span className="bk-ref" translate="no">
              {booking.ref}
            </span>
          </>
        ) : null}
      </p>
      {booking.note ? <p className="bk-note">{booking.note}</p> : null}
      <div className="bk-actions">
        {!past ? (
          <>
            <button
              className="btn"
              type="button"
              onClick={() => downloadFile(buildBookingIcs(booking, text), bookingIcsFileName(booking), 'text/calendar;charset=utf-8')}
            >
              {t('bkCalendar')}
            </button>
            <a className="btn secondary" href={bookingGoogleCalendarUrl(booking, text)} target="_blank" rel="noopener noreferrer">
              {t('bkGoogle')}
            </a>
          </>
        ) : null}
        {booking.ref ? (
          <button className="btn secondary" type="button" onClick={copy} aria-live="polite">
            {copied ? t('bkCopied') : t('bkCopy')}
          </button>
        ) : null}
        <button className="btn secondary" type="button" onClick={() => onOpenTemple(temple.id)}>
          {t('bkOpenTemple')}
        </button>
        {temple.domainUnconfirmed ? t('checkerUnconfirmedTitle') : <a className="btn secondary" href={temple.officialUrl} target="_blank" rel="noopener noreferrer">
          {t('bkOfficial')}
        </a>}
      </div>
      <div className="bk-manage">
        <button className="bk-link" type="button" onClick={onEdit} aria-label={`${t('bkEdit')}: ${names.short}, ${bookingDateLabel(booking, locale)}`}>
          {t('bkEdit')}
        </button>
        <button
          className={`bk-link${confirming ? ' bk-danger' : ''}`}
          type="button"
          onClick={() => (confirming ? onDelete() : setConfirming(true))}
          onBlur={() => setConfirming(false)}
          aria-label={`${confirming ? t('bkDeleteConfirm') : t('bkDelete')}: ${names.short}, ${bookingDateLabel(booking, locale)}`}
        >
          {confirming ? t('bkDeleteConfirm') : t('bkDelete')}
        </button>
      </div>
    </li>
  )
}

/**
 * "My bookings" in My Yatra: bookings made on official portals, kept on this phone only,
 * with calendar reminders and a copy file for moving to a new phone.
 */
export function MyBookings({ now, onOpenTemple, locale, t }: { now: Date; onOpenTemple: (id: string) => void } & I18nProps) {
  const [bookings, setBookings] = useBookings()
  const [editing, setEditing] = useState<string | 'new' | null>(null)
  // Kept as label keys, so a language change mid-visit shows the notice in the new language.
  const [notice, setNotice] = useState<Array<{ key: DictKey; vars?: Record<string, number> }>>([])
  const say = (key: DictKey, vars?: Record<string, number>) => setNotice([{ key, vars }])
  const fileInput = useRef<HTMLInputElement>(null)
  const addButton = useRef<HTMLButtonElement>(null)
  const { upcoming, past } = splitBookings(bookings, now)

  const save = (draft: BookingDraft) => {
    const id = editing && editing !== 'new' ? editing : newBookingId()
    setBookings((current) => upsertBooking(current, { ...draft, id }))
    setEditing(null)
    say('bkSaved')
    window.setTimeout(() => addButton.current?.focus(), 0)
  }

  const remove = (id: string) => {
    setBookings((current) => removeBooking(current, id))
    say('bkDeleted')
    window.setTimeout(() => addButton.current?.focus(), 0)
  }

  const exportCopy = async () => {
    const content = exportBookings(bookings)
    const name = exportFileName()
    setNotice([])
    try {
      const file = new File([content], name, { type: 'application/json' })
      const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean }
      if (typeof nav.share === 'function' && nav.canShare?.({ files: [file] })) {
        await nav.share({ files: [file], title: t('bkTitle') })
        say('bkExported')
        return
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      /* sharing not possible: fall back to a download */
    }
    downloadFile(content, name, 'application/json')
    say('bkExported')
  }

  const importCopy = async (file: File | undefined) => {
    if (!file) return
    if (file.size > 512 * 1024) {
      say('bkImportBad')
      return
    }
    const text = await file.text()
    const result = importBookings(bookings, text, TEMPLES)
    if (result.invalid) {
      say('bkImportBad')
      return
    }
    setBookings(result.bookings)
    setNotice([
      { key: 'bkImported', vars: { added: result.added, updated: result.updated } },
      ...(result.skipped ? [{ key: 'bkImportSkipped' as const, vars: { n: result.skipped } }] : []),
    ])
  }

  const editingBooking = editing && editing !== 'new' ? bookings.find((booking) => booking.id === editing) : undefined

  return (
    <section className="panel bookings" id="bookings" aria-labelledby="bookings-title">
      <h2 className="section-title" id="bookings-title">
        {t('bkTitle')}
      </h2>
      <p className="muted">{t('bkIntro')}</p>
      <p className="bk-privacy">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
          <path d="M12 3 5 6v5c0 4.4 3 8.3 7 10 4-1.7 7-5.6 7-10V6l-7-3Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="m9 12 2 2 4-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span>{t('bkPrivacy')}</span>
      </p>

      {editing ? (
        <BookingForm
          key={editing}
          initial={editingBooking ? { ...editingBooking } : emptyDraft()}
          onSave={save}
          onCancel={() => {
            setEditing(null)
            window.setTimeout(() => addButton.current?.focus(), 0)
          }}
          locale={locale}
          t={t}
        />
      ) : (
        <button ref={addButton} className="btn bk-add" type="button" onClick={() => setEditing('new')}>
          <span aria-hidden="true">＋</span> {t('bkAdd')}
        </button>
      )}

      {notice.length > 0 ? (
        <p className="muted small bk-notice" role="status">
          {notice.map((item) => t(item.key, item.vars)).join(' ')}
        </p>
      ) : null}

      {upcoming.length === 0 && !editing ? <p className="muted small bk-empty">{t('bkEmpty')}</p> : null}

      {upcoming.length > 0 ? (
        <>
          <h3 className="bk-subhead">{t('bkUpcoming')}</h3>
          <p className="muted small">{t('bkCalendarHint')}</p>
          <ul className="bk-list">
            {upcoming.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                now={now}
                onEdit={() => setEditing(booking.id)}
                onDelete={() => remove(booking.id)}
                onOpenTemple={onOpenTemple}
                locale={locale}
                t={t}
              />
            ))}
          </ul>
        </>
      ) : null}

      {past.length > 0 ? (
        <details className="bk-past-list">
          <summary>{t('bkPast', { n: past.length })}</summary>
          <ul className="bk-list">
            {past.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                now={now}
                past
                onEdit={() => setEditing(booking.id)}
                onDelete={() => remove(booking.id)}
                onOpenTemple={onOpenTemple}
                locale={locale}
                t={t}
              />
            ))}
          </ul>
        </details>
      ) : null}

      <details className="bk-move">
        <summary>{t('bkMove')}</summary>
        <p className="muted small">{t('bkMoveHint')}</p>
        <div className="row">
          <button className="btn secondary" type="button" onClick={exportCopy} disabled={bookings.length === 0}>
            {t('bkExport')}
          </button>
          <button className="btn secondary" type="button" onClick={() => fileInput.current?.click()}>
            {t('bkImport')}
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(event) => {
              void importCopy(event.target.files?.[0])
              event.target.value = ''
            }}
          />
        </div>
      </details>
    </section>
  )
}
