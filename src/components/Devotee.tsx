import { useMemo, useState } from 'react'
import { TEMPLES } from '../data/temples'
import { dressRuleFor, hoursFor, visitRulesFor, DRESS_RULES, type DressRule, type MenFigure, type WomenFigure } from '../data/devotee'
import { matchTemples, nextThree } from '../lib/finder'
import { openNow } from '../lib/hours'
import { openNowWords } from '../lib/openNowWords'
import { downloadQuotaIcs } from '../lib/ics'
import { formatCountdown, formatIstDateTime, formatIstTime } from '../lib/ist'
import { countdownAllowed, templeReviewedOn, trustFromSourceKind } from '../lib/trust'
import { STALE_AFTER_DAYS, daysSince, sourcesFor } from '../data/sources'
import {
  countdownLabelsFor,
  displayTempleName,
  intlTag,
  quotaTitle,
  templeProse,
  type I18nProps,
  type Locale,
} from '../i18n'
import type { Temple, UpcomingQuota } from '../types'
import { TempleSketch } from './TempleSketch'
import { TraditionMotif } from './Icons'
import { JainTirthGroups } from './JainTirths'
import { SachetCardFlag } from './SachetAlerts'
import { initialFinderFilter, jainTirthCount } from '../lib/jainTirths'
import { TrustBadge } from './TrustBadge'
import { SourceLink } from './SourceLink'
import { COLLECTIONS } from '../data/collections'
import { dateFormat } from '../lib/dateFormat'

function formatChecked(iso: string, locale: Locale): string {
  return dateFormat(intlTag(locale), { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${iso}T00:00:00Z`),
  )
}

/* ---------- Dress drawings (original, simple line figures) ---------- */

function MenDrawing({ kind }: { kind: MenFigure }) {
  return (
    <>
      <circle className="fig-skin" cx="40" cy="20" r="11" />
      <path className="fig-hair" d="M29 18 Q30 7 40 7 Q50 7 51 18 Q47 12 40 12 Q33 12 29 18Z" />
      <rect className="fig-skin" x="36" y="30" width="8" height="6" rx="2" />
      {kind === 'dhoti-upper' ? (
        <>
          {/* kurta-style upper cloth */}
          <path className="fig-top" d="M24 38 Q40 33 56 38 L60 74 L20 74Z" />
          <path className="fig-top" d="M24 38 L14 66 L20 68 L28 46Z" />
          <path className="fig-top" d="M56 38 L66 66 L60 68 L52 46Z" />
          <path className="fig-line" d="M40 36 L40 52" />
        </>
      ) : (
        <>
          {/* bare chest, arms */}
          <path className="fig-skin" d="M25 38 Q40 33 55 38 L57 74 L23 74Z" />
          <path className="fig-skin" d="M25 38 L15 66 L20 68 L29 46Z" />
          <path className="fig-skin" d="M55 38 L65 66 L60 68 L51 46Z" />
          {/* thin sacred thread / shoulder cloth line */}
          <path className="fig-line" d="M30 39 L50 72" />
        </>
      )}
      <circle className="fig-skin" cx="17" cy="69" r="3.5" />
      <circle className="fig-skin" cx="63" cy="69" r="3.5" />
      {/* dhoti: wraps from waist to ankle, with a front pleat */}
      <path className="fig-dhoti" d="M21 72 L59 72 L62 132 L18 132Z" />
      <path className="fig-border" d="M18 128 L62 128 L62 132 L18 132Z" />
      <path className="fig-line" d="M40 74 L37 130" />
      <path className="fig-line" d="M40 74 L44 130" />
      <ellipse className="fig-skin" cx="31" cy="136" rx="6" ry="3" />
      <ellipse className="fig-skin" cx="49" cy="136" rx="6" ry="3" />
    </>
  )
}

function WomenDrawing({ kind }: { kind: WomenFigure }) {
  void kind
  return (
    <>
      <circle className="fig-hair" cx="51" cy="13" r="6" />
      <circle className="fig-skin" cx="40" cy="20" r="11" />
      <path className="fig-hair" d="M29 20 Q28 7 40 7 Q52 7 51 20 Q48 11 40 11 Q32 11 29 20Z" />
      <circle className="fig-bindi" cx="40" cy="15" r="1.4" />
      <rect className="fig-skin" x="36" y="30" width="8" height="6" rx="2" />
      {/* blouse with short sleeves */}
      <path className="fig-blouse" d="M25 38 Q40 33 55 38 L55 56 L25 56Z" />
      <path className="fig-skin" d="M25 42 L15 68 L20 70 L29 50Z" />
      <path className="fig-skin" d="M55 42 L65 68 L60 70 L51 50Z" />
      <circle className="fig-skin" cx="17" cy="71" r="3.5" />
      <circle className="fig-skin" cx="63" cy="71" r="3.5" />
      {/* saree skirt to the ankle */}
      <path className="fig-saree" d="M25 54 L55 54 L64 132 L16 132Z" />
      <path className="fig-border" d="M16 127 L64 127 L64 132 L16 132Z" />
      <path className="fig-line" d="M36 58 L32 126" />
      <path className="fig-line" d="M42 58 L42 126" />
      {/* pallu over the left shoulder */}
      <path className="fig-pallu" d="M25 38 L35 37 L56 70 L50 100 L44 72 Z" />
      <ellipse className="fig-skin" cx="32" cy="136" rx="6" ry="3" />
      <ellipse className="fig-skin" cx="48" cy="136" rx="6" ry="3" />
    </>
  )
}

export function DressFigure({ who, kind, label }: { who: 'men' | 'women'; kind: MenFigure | WomenFigure; label: string }) {
  return (
    <svg className="dress-fig" viewBox="0 0 80 142" role="img" aria-label={label} focusable="false">
      {who === 'men' ? <MenDrawing kind={kind as MenFigure} /> : <WomenDrawing kind={kind as WomenFigure} />}
    </svg>
  )
}

/* ---------- Dress code card ---------- */

export function DressCodeCard({
  rule,
  temple,
  locale,
  t,
  showName = false,
  onOpen,
}: { rule: DressRule; temple: Temple; showName?: boolean; onOpen?: () => void } & I18nProps) {
  const name = displayTempleName(locale, temple).short
  const english = locale === 'en'
  return (
    <article className="dress-card panel">
      {showName ? (
        onOpen ? (
          <button className="dress-name" type="button" onClick={onOpen}>
            {name} <span aria-hidden="true">›</span>
          </button>
        ) : (
          <h4 className="dress-name">{name}</h4>
        )
      ) : null}
      <div className="dress-figures">
        <figure>
          <DressFigure who="men" kind={rule.men.figure} label={t('dressFigureMen')} />
          <figcaption>
            <strong>{t('dressMen')}</strong>
            {english ? <span>{rule.men.wear}</span> : null}
          </figcaption>
        </figure>
        <figure>
          <DressFigure who="women" kind={rule.women.figure} label={t('dressFigureWomen')} />
          <figcaption>
            <strong>{t('dressWomen')}</strong>
            {english ? <span>{rule.women.wear}</span> : null}
          </figcaption>
        </figure>
      </div>
      {english ? (
        <>
          {rule.notAllowed ? (
            <p className="dress-line">
              <span aria-hidden="true">✕ </span>
              <strong>{t('dressNotAllowedLabel')}:</strong> {rule.notAllowed}
            </p>
          ) : null}
          <p className="dress-line muted">
            <strong>{t('dressAppliesLabel')}:</strong> {rule.appliesTo}
          </p>
        </>
      ) : (
        <>
          <p className="dress-line">{templeProse(locale, temple, 'dressCode')}</p>
          <details className="dress-english">
            <summary>{t('dressOfficialWording')}</summary>
            <p lang="en">
              {t('dressMen')}: {rule.men.wear}. {t('dressWomen')}: {rule.women.wear}.
              {rule.notAllowed ? ` ${t('dressNotAllowedLabel')}: ${rule.notAllowed}.` : ''} {t('dressAppliesLabel')}: {rule.appliesTo}.
            </p>
          </details>
        </>
      )}
      <p className="source">
        <a href={rule.source.url} target="_blank" rel="noopener noreferrer">
          {t('dressSourceLine', { source: rule.source.label, date: formatChecked(rule.source.checkedOn, locale) })} ↗
        </a>
      </p>
    </article>
  )
}

export function WhatToWear({ locale, t, onOpenTemple }: { onOpenTemple: (id: string) => void } & I18nProps) {
  const cards = DRESS_RULES.map((rule) => ({ rule, temple: TEMPLES.find((item) => item.id === rule.templeId) })).filter(
    (item): item is { rule: DressRule; temple: Temple } => Boolean(item.temple),
  )
  return (
    <section className="panel wear-section" id="wear" aria-labelledby="wear-title">
      <h2 id="wear-title" className="section-title">
        {t('whatToWearTitle')}
      </h2>
      <p className="muted">{t('whatToWearNote')}</p>
      <div className="dress-grid">
        {cards.map(({ rule, temple }) => (
          <DressCodeCard
            key={rule.templeId}
            rule={rule}
            temple={temple}
            locale={locale}
            t={t}
            showName
            onOpen={() => onOpenTemple(temple.id)}
          />
        ))}
      </div>
    </section>
  )
}

/* ---------- Today at a glance ---------- */

export function TodayAtGlance({ temple, now, locale, t }: { temple: Temple; now: Date } & I18nProps) {
  const hours = hoursFor(temple.id)
  const glance = openNowWords(temple, now, locale, t)
  if (!hours) {
    return (
      <p className="glance glance-unknown">
        <span aria-hidden="true">{glance.icon} </span>
        {glance.line}
      </p>
    )
  }
  const tag = intlTag(locale)
  const info = openNow(hours, now)
  const today = info.today
  const rows = today
    ? [
        ...today.sessions.map((s) => ({
          at: s.open.getTime(),
          label: t('todayListDarshan'),
          time: `${formatIstTime(s.open, tag)} – ${formatIstTime(s.close, tag)}`,
          lang: undefined as string | undefined,
        })),
        ...(today.startsAt
          ? [{ at: today.startsAt.getTime(), label: t('todayListStarts'), time: formatIstTime(today.startsAt, tag), lang: undefined }]
          : []),
        ...today.events.map((e) => ({
          at: e.at.getTime(),
          label: e.name,
          time: e.end ? `${formatIstTime(e.at, tag)} – ${formatIstTime(e.end, tag)}` : formatIstTime(e.at, tag),
          lang: 'en',
        })),
      ].sort((a, b) => a.at - b.at)
    : []
  return (
    <div className={`glance ${glance.cls}`}>
      {/* Polite: the line changes when a window opens or closes, not every second. */}
      <p className="glance-line" aria-live="polite">
        <span aria-hidden="true">{glance.icon} </span>
        <strong>{glance.line}</strong>
      </p>
      {glance.extra ? (
        <p className="glance-next">
          <span>{glance.extra}</span>
          {glance.countdown ? <span className="countdown"> · {glance.countdown}</span> : null}
        </p>
      ) : null}
      {rows.length ? (
        <details className="glance-today">
          <summary>{t('todayListTitle')}</summary>
          <ul>
            {rows.map((row, i) => (
              <li key={i}>
                <span className="glance-time">{row.time}</span> <span lang={row.lang}>{row.label}</span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
      {hours.note ? (
        <p className="muted small" lang="en">
          {hours.note}
        </p>
      ) : null}
      <p className="source">
        <a href={hours.source.url} target="_blank" rel="noopener noreferrer">
          {t('todayFromTimetable', { source: hours.source.label, date: formatChecked(hours.source.checkedOn, locale) })}
        </a>
      </p>
    </div>
  )
}

/* ---------- Before you go ---------- */

export function BeforeYouGo({ temple, now, locale, t }: { temple: Temple; now: Date } & I18nProps) {
  const visit = visitRulesFor(temple.id)
  const hasDressCard = Boolean(dressRuleFor(temple.id))
  return (
    <section className="before-go" aria-labelledby="before-go-title">
      <h3 id="before-go-title" className="section-title">
        {t('beforeYouGoTitle')}
      </h3>
      {visit ? (
        <div className="check own-rules">
          <h4>{t('templeOwnRules')}</h4>
          <ul lang="en">
            {visit.rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
          <p className="source">
            <a href={visit.source.url} target="_blank" rel="noopener noreferrer">
              {t('dressSourceLine', { source: visit.source.label, date: formatChecked(visit.source.checkedOn, locale) })} ↗
            </a>
          </p>
        </div>
      ) : null}
      <ul className="go-strip">
        <li>
          <span className="go-icon" aria-hidden="true">🪪</span>
          <div>
            <strong>{t('idProof')}</strong>
            <p>{templeProse(locale, temple, 'idProof')}</p>
          </div>
        </li>
        <li>
          <span className="go-icon" aria-hidden="true">📵</span>
          <div>
            <strong>{t('lockerRules')}</strong>
            <p>{templeProse(locale, temple, 'lockerRules')}</p>
          </div>
        </li>
        {hasDressCard ? null : (
          <li>
            <span className="go-icon" aria-hidden="true">👕</span>
            <div>
              <strong>{t('dressCode')}</strong>
              <p>{templeProse(locale, temple, 'dressCode')}</p>
            </div>
          </li>
        )}
      </ul>
      <CheckedSources temple={temple} now={now} locale={locale} t={t} />
    </section>
  )
}

const SOURCE_KIND_KEY = {
  temple: 'sourceKindTemple',
  government: 'sourceKindGovernment',
  press: 'sourceKindPress',
  listed: 'sourceKindListed',
} as const

/** "Last checked" date for a temple, with every page its facts rest on. */
export function CheckedSources({ temple, now, locale, t }: { temple: Temple; now: Date } & I18nProps) {
  const checked = templeReviewedOn(temple)
  const days = daysSince(checked, now)
  const sources = sourcesFor(temple.id)
  return (
    <div className="checked-sources">
      <p className="checked-line">
        <strong>{t('lastCheckedLine', { date: formatChecked(checked, locale) })}</strong>
        {days > STALE_AFTER_DAYS ? <span className="checked-old"> {t('checkedOld', { days: String(days) })}</span> : null}
      </p>
      {sources.length ? (
        <>
          <p className="muted small">{t('sourcesTitle')}</p>
          <ul className="source-list">
            {sources.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noopener noreferrer">
                  {source.label} ↗
                </a>{' '}
                <span className="muted small">({t(SOURCE_KIND_KEY[source.kind])})</span>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  )
}

/* ---------- Home: one search box ---------- */

const POPULAR_IDS = ['tirumala', 'sabarimala', 'shirdi', 'vaishno-devi', 'kashi', 'guruvayur']


export type FinderFilter = 'all' | 'jyotirlinga' | 'char-dham' | 'jain'

/** Home: a search box over the six most visited temples. Explore: every temple, with filters. */
export function HomeFinder({
  locale,
  t,
  onOpenTemple,
  mode = 'home',
}: { onOpenTemple: (id: string) => void; mode?: 'home' | 'explore' } & I18nProps) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<FinderFilter>(() => (mode === 'explore' ? initialFinderFilter() : 'all'))
  const results = useMemo(() => matchTemples(query, locale), [query, locale])
  const popular = POPULAR_IDS.map((id) => TEMPLES.find((temple) => temple.id === id)).filter((temple): temple is Temple => Boolean(temple))
  const everyone = [...popular, ...TEMPLES.filter((temple) => !POPULAR_IDS.includes(temple.id))]
  const base = query.trim() ? results : mode === 'home' ? popular : everyone
  const inFilter = (temple: Temple) => {
    if (filter === 'all') return true
    if (filter === 'jain') return temple.tradition === 'jain'
    const collection = COLLECTIONS.find((c) => c.id === filter)
    return Boolean(collection?.members.some((member) => member.templeId === temple.id))
  }
  const shown = mode === 'explore' ? base.filter(inFilter) : query.trim() ? base.slice(0, 6) : base
  // The Jain tirths view groups the tirths by state when nothing is typed.
  const grouped = mode === 'explore' && filter === 'jain' && !query.trim()
  const filters: Array<{ id: FinderFilter; label: string }> = [
    { id: 'all', label: t('regionAll') },
    { id: 'jyotirlinga', label: t('colJyotiTitle') },
    { id: 'char-dham', label: t('colCharDhamTitle') },
    { id: 'jain', label: t('jainTitle') },
  ]
  const inputId = mode === 'home' ? 'finder-input' : 'explore-input'
  return (
    <section className={`panel finder finder-${mode}`} aria-labelledby={`${inputId}-title`}>
      <label id={`${inputId}-title`} htmlFor={inputId} className="finder-title">
        {t('finderTitle')}
      </label>
      <input
        id={inputId}
        className="finder-input"
        type="search"
        value={query}
        placeholder={t('finderPlaceholder')}
        autoComplete="off"
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && results[0]) onOpenTemple(results[0].id)
        }}
      />
      <p className="muted small" id={`${inputId}-hint`}>
        {t('finderHint')}
      </p>
      {mode === 'explore' ? (
        <div className="pills finder-filters" role="group" aria-label={t('filterLabel')}>
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`pill${filter === item.id ? ' active' : ''}`}
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
      {query.trim() && shown.length === 0 ? <p className="note">{t('finderNoMatch')}</p> : null}
      {mode === 'explore' && filter === 'jain' ? <p className="jain-intro">{t('jainIntro')}</p> : null}
      {grouped ? <JainTirthGroups temples={shown} onOpenTemple={onOpenTemple} locale={locale} t={t} /> : null}
      {grouped ? null : (
      <ul className="finder-results" aria-describedby={`${inputId}-hint`}>
        {shown.map((temple) => {
          const names = displayTempleName(locale, temple)
          return (
            <li key={temple.id}>
              <button type="button" className="finder-btn" onClick={() => onOpenTemple(temple.id)}>
                <TempleSketch templeId={temple.id} className="finder-sketch" />
                <strong>{names.short}</strong>
                <span>{names.place}</span>
                <SachetCardFlag templeId={temple.id} t={t} />
              </button>
            </li>
          )
        })}
      </ul>
      )}
      {mode === 'home' && !query.trim() ? (
        <>
          <a className="see-all finder-all" href="#/explore">
            {t('seeAllTemples', { n: String(TEMPLES.length) })} ›
          </a>
          <a className="jain-entry" href="#/explore?f=jain">
            <TraditionMotif tradition="jain" label={t('motifJain')} />
            <span>
              <strong>{t('jainHomeLink', { n: String(jainTirthCount()) })}</strong>
              <span className="muted small">{t('jainHomeSub')}</span>
            </span>
            <span aria-hidden="true">›</span>
          </a>
        </>
      ) : null}
    </section>
  )
}

/* ---------- Home: next three openings ---------- */


export function NextOpenings({
  quotas,
  now,
  locale,
  t,
  onOpenTemple,
}: { quotas: UpcomingQuota[]; now: Date; onOpenTemple: (id: string) => void } & I18nProps) {
  const next = nextThree(quotas, now)
  if (next.length === 0) return null
  return (
    <section className="next-openings" aria-labelledby="next-title">
      <h2 id="next-title" className="section-title">
        {t('nextOpeningsTitle')}
      </h2>
      <ol className="next-list">
        {next.map((quota) => {
          const temple = TEMPLES.find((item) => item.id === quota.templeId)
          const name = temple ? displayTempleName(locale, temple).short : quota.templeName
          const title = quotaTitle(locale, quota.ruleId) ?? quota.title
          return (
            <li key={`${quota.templeId}:${quota.ruleId}`} className="next-card panel">
              <div className="row">
                <TrustBadge trust={trustFromSourceKind(quota.sourceKind)} t={t} />
              </div>
              <button type="button" className="next-name" onClick={() => onOpenTemple(quota.templeId)}>
                {name}
              </button>
              <p className="next-title">{title}</p>
              <p className="next-when">
                <strong>{formatIstDateTime(quota.opensAt, intlTag(locale))} IST</strong>
                {countdownAllowed(quota.sourceKind) ? (
                  <span className="countdown"> · {formatCountdown(quota.opensAt.getTime() - now.getTime(), countdownLabelsFor(t))}</span>
                ) : (
                  <span className="not-confirmed"> · {t('dateNotConfirmed')}</span>
                )}
              </p>
              {quota.sourceUrl ? (
                <p className="source next-source">
                  <SourceLink url={quota.sourceUrl} t={t} bare />
                </p>
              ) : null}
              <div className="row">
                <button className="btn secondary" type="button" onClick={() => downloadQuotaIcs(quota, locale)}>
                  {t('downloadIcs')}
                </button>
                <a className="btn" href={quota.officialUrl} target="_blank" rel="noopener noreferrer">
                  {t('officialPortal')}
                </a>
              </div>
            </li>
          )
        })}
      </ol>
      <a className="see-all" href="#/calendar">
        {t('nextOpeningsMore')} ›
      </a>
    </section>
  )
}
