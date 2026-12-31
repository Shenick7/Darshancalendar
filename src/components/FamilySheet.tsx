import { useEffect, useState, type ReactNode } from 'react'
import type { Temple } from '../types'
import type { I18nProps } from '../i18n'
import { FAMILY_TOPICS, FAMILY_TOPIC_KEYS, publishedTopicCount, type FamilyLine, type FamilySheet as Sheet, type FamilyTopicId } from '../data/family/types'
import '../styles/family.css'

/** One small chunk per temple, fetched only when the Visit tab opens. */
const LOADERS = import.meta.glob<Record<string, Sheet | undefined>>([
  '../data/family/*.ts',
  '!../data/family/index.ts',
  '!../data/family/types.ts',
])

function pickSheet(mod: Record<string, unknown>, id: string): Sheet | null {
  for (const value of Object.values(mod)) {
    const sheet = value as Sheet | undefined
    if (sheet && typeof sheet === 'object' && sheet.templeId === id) return sheet
  }
  return null
}

/** Simple line icons, one per topic. Decorative: the heading carries the meaning. */
function TopicIcon({ id }: { id: FamilyTopicId }) {
  const paths: Record<FamilyTopicId, ReactNode> = {
    seniors: (
      <>
        <circle cx="10" cy="5" r="2" />
        <path d="M10 8v6l-2 6M10 14l3 6M10 10l-3 3M17 10v10M15 10h2" />
      </>
    ),
    mobility: (
      <>
        <circle cx="9" cy="4" r="1.8" />
        <path d="M9 7v6h6l2 5M9 10h5" />
        <path d="M7.5 11.5a5 5 0 1 0 6.5 6" />
      </>
    ),
    children: (
      <>
        <circle cx="12" cy="6" r="2.5" />
        <path d="M8 21v-5l-2-3 4-3h4l4 3-2 3v5" />
      </>
    ),
    food: (
      <>
        <path d="M4 12h16a8 8 0 0 1-16 0Z" />
        <path d="M9 8c0-2 2-2 2-4M13 8c0-2 2-2 2-4" />
      </>
    ),
    medical: (
      <>
        <rect x="4" y="4" width="16" height="16" rx="3" />
        <path d="M12 8v8M8 12h8" />
      </>
    ),
    cloakroom: (
      <>
        <rect x="5" y="8" width="14" height="12" rx="2" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2M12 13v3" />
      </>
    ),
    footwear: (
      <>
        <path d="M4 16c0-3 1-8 3-9l2 4c2 1 5 1 7 2 2 1 4 2 4 4v1H4Z" />
        <path d="M4 19h16" />
      </>
    ),
    water: <path d="M12 3c3 4.5 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-6.5 6-11Z" />,
  }
  return (
    <span className="fs-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        {paths[id]}
      </svg>
    </span>
  )
}

function Line({ line, sheet }: { line: FamilyLine; sheet: Sheet }) {
  const refs = line.src.map((i) => sheet.sources[i]).filter(Boolean)
  return (
    <li>
      {line.text}{' '}
      {refs.length ? (
        <span className="fs-refs">
          {refs.map((ref, n) => (
            <a key={n} href={ref.url} target="_blank" rel="noopener noreferrer" title={ref.label}>
              {ref.label}
            </a>
          ))}
        </span>
      ) : null}
    </li>
  )
}

/**
 * Family visit sheet on the temple's Visit tab: eight topics a family asks about,
 * each line from the temple's own pages or a government page, linked to it.
 * Where no official page says anything, the topic says so plainly.
 */
export function FamilySheet({ temple, locale, t }: { temple: Temple } & I18nProps) {
  const [loaded, setLoaded] = useState<{ id: string; sheet: Sheet | null } | null>(null)
  const load = LOADERS[`../data/family/${temple.id}.ts`]

  useEffect(() => {
    if (!load) return
    let live = true
    load()
      .then((mod) => {
        if (live) setLoaded({ id: temple.id, sheet: pickSheet(mod, temple.id) })
      })
      .catch(() => {
        if (live) setLoaded({ id: temple.id, sheet: null })
      })
    return () => {
      live = false
    }
  }, [load, temple.id])

  const dbg = <p className="fs-debug">FS-DEBUG load={String(Boolean(load as unknown))} keys={Object.keys(LOADERS).length} id={temple.id} state={loaded ? (loaded.sheet ? 'sheet' : 'none') : 'pending'}</p>
  if (!load) return dbg
  const current = loaded?.id === temple.id ? loaded : null
  const sheet = current?.sheet ?? null
  const failed = current !== null && current.sheet === null
  const headingId = `fs-h-${temple.id}`

  return (
    <section className="family-sheet" aria-labelledby={headingId}>
      {dbg}
      <h3 id={headingId} className="section-title">
        {t('familySheetTitle')}
      </h3>
      <p className="fs-lead">{t('familySheetLead')}</p>
      {failed ? (
        <p role="alert">{t('familySheetError')}</p>
      ) : !sheet ? (
        <div className="fs-skeleton" role="status" aria-busy="true" aria-label={t('familySheetLoading')}>
          <span />
          <span />
          <span />
        </div>
      ) : (
        <>
          <p className="fs-count">
            <span className="fs-meter" aria-hidden="true">
              {FAMILY_TOPICS.map((id) => (
                <span key={id} className={sheet.topics[id]?.length ? 'on' : ''} />
              ))}
            </span>
            {t('familySheetCount', { n: publishedTopicCount(sheet), total: FAMILY_TOPICS.length })}
          </p>
          {locale !== 'en' ? <p className="fs-lang">{t('familySheetEnglish')}</p> : null}
          <div className="fs-grid">
            {FAMILY_TOPICS.map((id) => {
              const lines = sheet.topics[id] ?? []
              return (
                <div key={id} className={`fs-topic${lines.length ? '' : ' fs-empty'}`} data-topic={id}>
                  <h4>
                    <TopicIcon id={id} />
                    {t(FAMILY_TOPIC_KEYS[id])}
                  </h4>
                  {lines.length ? (
                    <ul lang="en">
                      {lines.map((line, i) => (
                        <Line key={i} line={line} sheet={sheet} />
                      ))}
                    </ul>
                  ) : (
                    <p className="fs-none">{t('familyNotPublished')}</p>
                  )}
                </div>
              )
            })}
          </div>
          <p className="fs-checked">
            {t('familySheetChecked', {
              date: new Date(`${sheet.checkedOn}T00:00:00+05:30`).toLocaleDateString(locale === 'en' ? 'en-IN' : `${locale}-IN`, {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                timeZone: 'Asia/Kolkata',
              }),
            })}
          </p>
        </>
      )}
    </section>
  )
}
