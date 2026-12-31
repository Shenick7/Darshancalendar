import { COLLECTIONS, type SacredCollection } from '../data/collections'
import { TEMPLES } from '../data/temples'
import { displayTempleName, type I18nProps } from '../i18n'
import { collectionProgress } from '../lib/collections'
import { JOURNAL_KEY, parseJournal, type Journal } from '../lib/journal'
import { TempleSketch } from './TempleSketch'
import '../styles/collections.css'

function readJournal(): Journal {
  try {
    return parseJournal(window.localStorage.getItem(JOURNAL_KEY), TEMPLES)
  } catch {
    return {}
  }
}

const TEXT = {
  'char-dham': { title: 'colCharDhamTitle', sub: 'colCharDhamSub' },
  jyotirlinga: { title: 'colJyotiTitle', sub: 'colJyotiSub' },
} as const

function memberName(templeId: string, shrine: 'kedarnath' | 'badrinath' | undefined, props: I18nProps): string {
  if (shrine) return props.t(shrine === 'kedarnath' ? 'colKedarnath' : 'colBadrinath')
  const temple = TEMPLES.find((item) => item.id === templeId)
  return temple ? displayTempleName(props.locale, temple).short : templeId
}

function CollectionCard({
  collection,
  journal,
  onOpenTemple,
  locale,
  t,
}: { collection: SacredCollection; journal: Journal; onOpenTemple: (id: string) => void } & I18nProps) {
  const { visited, counted, onSite, total, hasShared } = collectionProgress(collection, journal)
  const sources = [...new Map(collection.members.map((member) => [member.source.url, member.source])).values()]
  const text = TEXT[collection.id]
  return (
    <article className="col-card">
      <div className="col-head">
        <h3>{t(text.title)}</h3>
        <p className="muted small">{t(text.sub, { n: onSite, total })}</p>
      </div>
      <div className="col-progress" role="img" aria-label={t('colProgress', { n: visited, m: counted })}>
        <div className="col-bar">
          <span style={{ width: `${counted ? Math.round((visited / counted) * 100) : 0}%` }} />
        </div>
        <span className="small">{t('colProgress', { n: visited, m: counted })}</span>
      </div>
      <ul className="col-members">
        {collection.members.map((member) => {
          const done = Boolean(journal[member.templeId])
          const name = memberName(member.templeId, member.shrine, { locale, t })
          return (
            <li key={`${member.templeId}-${member.shrine ?? ''}`}>
              <button type="button" className={`col-member${done ? ' done' : ''}`} onClick={() => onOpenTemple(member.templeId)}>
                <TempleSketch templeId={member.templeId} className="col-sketch" />
                <span>{name}</span>
                {done ? (
                  <span className="col-tick" aria-label={t('colVisited')}>
                    ✓
                  </span>
                ) : null}
              </button>
            </li>
          )
        })}
      </ul>
      {total > onSite ? <p className="muted small">{t('colNotHere', { n: total - onSite })}</p> : null}
      {hasShared ? <p className="muted small">{t('colShared')}</p> : null}
      <details className="col-sources">
        <summary>{t('colSources')}</summary>
        <ul>
          {sources.map((source) => (
            <li key={source.url}>
              <a href={source.url} target="_blank" rel="noopener noreferrer">
                {source.label} ↗
              </a>
            </li>
          ))}
        </ul>
        <p className="muted small">{t('colChecked')}</p>
      </details>
    </article>
  )
}

/**
 * Char Dham and the Jyotirlingas: which shrines of each have a page here, and how many
 * the visitor has ticked in their darshan journal. Membership only from government pages.
 */
export function SacredCollections({ onOpenTemple, locale, t }: { onOpenTemple: (id: string) => void } & I18nProps) {
  // Read on every render: the home clock re-renders each second, so ticks made in the journal below show up here.
  const journal = readJournal()
  return (
    <section className="panel tool-panel collections" id="collections" aria-labelledby="collections-title">
      <p className="brand-kicker">{t('colKicker')}</p>
      <h2 className="section-title compact" id="collections-title">
        {t('colTitle')}
      </h2>
      <p className="muted">{t('colIntro')}</p>
      <div className="col-grid">
        {COLLECTIONS.map((collection) => (
          <CollectionCard key={collection.id} collection={collection} journal={journal} onOpenTemple={onOpenTemple} locale={locale} t={t} />
        ))}
      </div>
      <a className="see-all" href="#journal">
        {t('colJournalLink')} ›
      </a>
    </section>
  )
}
