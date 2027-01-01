import { CARRY_TOPICS, stayDressFor, type CarryTopic, type TrustStay } from '../data/stays'
import type { SourceRef } from '../data/devotee'
import { intlTag, type I18nProps, type Translator } from '../i18n'
import type { Temple } from '../types'
import '../styles/stays.css'
import { dateFormat } from '../lib/dateFormat'

const TOPIC_KEY = {
  clothes: 'sdTopicClothes',
  phones: 'sdTopicPhones',
  bags: 'sdTopicBags',
  footwear: 'sdTopicFootwear',
  leather: 'sdTopicLeather',
  other: 'sdTopicOther',
} as const

function readOn(iso: string, tag: string): string {
  return dateFormat(tag, { numberingSystem: 'latn', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${iso}T00:00:00Z`),
  )
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

function Source({ source, t, tag }: { source: SourceRef; t: Translator; tag: string }) {
  return (
    <a className="sd-source" href={source.url} target="_blank" rel="noopener noreferrer">
      {t('sdSource', { source: source.label, date: readOn(source.checkedOn, tag) })} <span aria-hidden="true">↗</span>
    </a>
  )
}

function StayCard({ stay, t, tag }: { stay: TrustStay; t: Translator; tag: string }) {
  const more = [...(stay.moreSources ?? []), ...(stay.windowSource ? [stay.windowSource] : [])]
  return (
    <li className="sd-stay">
      <p className="sd-stay-head">
        <strong lang="en">{stay.name}</strong>
        <span className={`sd-badge ${stay.runBy}`}>{t(stay.runBy === 'trust' ? 'sdRunTrust' : 'sdRunGovt')}</span>
      </p>
      <p lang="en">{stay.detail}</p>
      {stay.window ? (
        <p className="sd-window">
          <strong>{t('sdWindow')}:</strong> <span lang="en">{stay.window}</span>
        </p>
      ) : null}
      {stay.bookUrl ? (
        <a className="btn secondary sd-book" href={stay.bookUrl} target="_blank" rel="noopener noreferrer">
          {t('bookOn', { domain: hostOf(stay.bookUrl) })} <span aria-hidden="true">↗</span>
        </a>
      ) : null}
      <p className="sd-sources">
        <Source source={stay.source} t={t} tag={tag} />
        {more.map((s) => (
          <Source key={s.url} source={s} t={t} tag={tag} />
        ))}
      </p>
    </li>
  )
}

/**
 * "What to wear and carry" and "Stay with the trust" on the Visit tab. Everything shown
 * rests on the trust's or a government's own page; gaps are said out loud, not filled.
 */
export function StayAndDress({ temple, locale, t }: { temple: Temple } & I18nProps) {
  const entry = stayDressFor(temple.id)
  if (!entry) return null
  const tag = intlTag(locale)
  const byTopic = CARRY_TOPICS.map((topic) => ({ topic, rules: entry.carry.filter((r) => r.topic === topic) })).filter((g) => g.rules.length)
  const gaps: CarryTopic[] = entry.unpublished
  const carryId = `sd-carry-${temple.id}`
  const stayId = `sd-stay-${temple.id}`

  return (
    <>
      <section className="sd-block" aria-labelledby={carryId}>
        <h3 className="section-title compact" id={carryId}>
          {t('sdCarryTitle')}
        </h3>
        <p className="muted small">{t('sdCarryIntro')}</p>
        {byTopic.length ? (
          <dl className="sd-topics">
            {byTopic.map(({ topic, rules }) => (
              <div key={topic} className="sd-topic">
                <dt>{t(TOPIC_KEY[topic])}</dt>
                {rules.map((rule) => (
                  <dd key={rule.text}>
                    <span lang="en">{rule.text}</span>
                    <br />
                    <Source source={rule.source} t={t} tag={tag} />
                  </dd>
                ))}
              </div>
            ))}
          </dl>
        ) : (
          <p className="sd-gap">{t('sdCarryNone')}</p>
        )}
        {byTopic.length && gaps.length ? (
          <p className="sd-gap">{t('sdUnpublished', { topics: gaps.map((g) => t(TOPIC_KEY[g])).join(', ') })}</p>
        ) : null}
      </section>

      <section className="sd-block" aria-labelledby={stayId}>
        <h3 className="section-title compact" id={stayId}>
          {t('sdStayTitle')}
        </h3>
        <p className="muted small">{t('sdStayIntro')}</p>
        {entry.stays.length ? (
          <ul className="sd-stays">
            {entry.stays.map((stay) => (
              <StayCard key={stay.name} stay={stay} t={t} tag={tag} />
            ))}
          </ul>
        ) : null}
        {entry.staysNote ? (
          <p className="sd-gap">
            <span lang="en">{entry.staysNote}</span>
            {entry.staysNoteSource ? (
              <>
                <br />
                <Source source={entry.staysNoteSource} t={t} tag={tag} />
              </>
            ) : null}
          </p>
        ) : null}
        {!entry.stays.length && !entry.staysNote ? <p className="sd-gap">{t('sdNoStays')}</p> : null}
        <div className="sd-warn" role="note">
          <p className="sd-warn-title">
            <span aria-hidden="true">⚠ </span>
            {t('sdWarnTitle')}
          </p>
          {entry.warning ? (
            <p>
              <span lang="en">{entry.warning.text}</span>
              <br />
              <Source source={entry.warning.source} t={t} tag={tag} />
            </p>
          ) : null}
          <p>{t('sdWarnAlways')}</p>
        </div>
      </section>
    </>
  )
}
