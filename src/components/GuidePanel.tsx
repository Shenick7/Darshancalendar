import { useEffect, useState } from 'react'
import type { Temple } from '../types'
import type { I18nProps } from '../i18n'
import { GUIDE_TOC } from '../data/guides/toc'
import { guideSectionTitle, type GuideItem, type GuideSection, type TempleGuide } from '../data/guides/types'
import { ReadAloud } from './ReadAloud'
import { guideReadParts } from '../lib/guides'
import { correctionNotice, correctionUrl, evidence } from '../lib/guideEvidence'
import { SITE_URL } from '../lib/site'
import '../styles/guide.css'

/** One small chunk per temple, fetched only when the Guide tab opens. */
const LOADERS = import.meta.glob<Record<string, TempleGuide | undefined>>([
  '../data/guides/*.ts',
  '!../data/guides/index.ts',
  '!../data/guides/toc.ts',
  '!../data/guides/types.ts',
])

function pickGuide(mod: Record<string, unknown>, id: string): TempleGuide | null {
  for (const value of Object.values(mod)) {
    const guide = value as TempleGuide | undefined
    if (guide && typeof guide === 'object' && guide.templeId === id) return guide
  }
  return null
}

function Item({ item, section }: { item: GuideItem; section: GuideSection }) {
  const info = evidence(section, item)
  if (!info) return <p>Under review. Confirm directly with the temple.</p>
  return (
    <>
      <p>{item.text}</p>
      <details className="guide-evidence">
        <summary>{info.summary}</summary>
        {info.sources.map((ref, i) => (
          <p key={i}>
            <a href={ref.url} target="_blank" rel="noopener noreferrer">{ref.label} ↗</a>
            <br />{ref.publisher} · {ref.host} · Reviewed <time dateTime={ref.checkedOn}>{ref.reviewed}</time>
          </p>
        ))}
      </details>
    </>
  )
}

/** The temple's pilgrim guide inside the sheet: section list on top, every line linked to its official page. */
export function GuidePanel({ temple, locale, t }: { temple: Temple } & I18nProps) {
  const [loaded, setLoaded] = useState<{ id: string; guide: TempleGuide | null } | null>(null)
  const toc = GUIDE_TOC[temple.id] ?? []
  const load = LOADERS[`../data/guides/${temple.id}.ts`]

  useEffect(() => {
    if (!load) return
    let live = true
    load()
      .then((mod) => {
        if (!live) return
        setLoaded({ id: temple.id, guide: pickGuide(mod, temple.id) })
      })
      .catch(() => {
        if (live) setLoaded({ id: temple.id, guide: null })
      })
    return () => {
      live = false
    }
  }, [load, temple.id])

  const current = loaded?.id === temple.id ? loaded : null
  const guide = current?.guide ?? null
  const failed = !load || (current !== null && current.guide === null)

  const staticPage = `/temple/${temple.id}/#guide`
  return (
    <div className="guide-panel">
      <p className="guide-lead">{t('guideCardBody', { n: toc.length })}</p>
      {locale !== 'en' ? <p className="guide-lang">{t('guideCardEnglish')}</p> : null}
      <nav className="guide-toc" aria-label={t('guideCardTitle')}>
        <ul>
          {toc.map((id) => (
            <li key={id}>
              <a
                href={`#gp-${id}`}
                lang="en"
                onClick={(event) => {
                  // Scroll inside the sheet without touching the address, which picks the app's screen.
                  event.preventDefault()
                  const target = document.getElementById(`gp-${id}`)
                  if (!target) return
                  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
                  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
                  target.querySelector('h3')?.setAttribute('tabindex', '-1')
                  target.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true })
                }}
              >
                {guideSectionTitle(id)}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {failed ? (
        <p>
          <a className="btn secondary" href={staticPage}>
            {t('guideCardOpen')}
          </a>
        </p>
      ) : !guide ? (
        <div className="guide-skeleton" aria-busy="true" aria-live="polite">
          <span />
          <span />
          <span />
        </div>
      ) : (
        <div lang="en">
          <a href={`/trust/#${temple.id}`}>Trust Centre · Sources and corrections</a>
          <ReadAloud
            key={temple.id}
            getParts={() => guideReadParts(guide)}
            lang="en-IN"
            label={locale === 'en' ? t('raReadAloud') : t('raReadGuideEnglish')}
            t={t}
          />
          {guide.sections.map((section) => (
            <section key={section.id} id={`gp-${section.id}`} className="guide-section" aria-labelledby={`gp-h-${section.id}`}>
              <h3 id={`gp-h-${section.id}`}>{guideSectionTitle(section.id)}</h3>
              {section.paras?.map((p, i) => (
                <Item key={`p${i}`} item={p} section={section} />
              ))}
              {section.points?.length ? (
                <ul>
                  {section.points.map((p, i) => (
                    <li key={`l${i}`}>
                      <Item item={p} section={section} />
                    </li>
                  ))}
                </ul>
              ) : null}
              {section.faq?.map((f, i) => (
                <details key={`f${i}`} className="guide-faq">
                  <summary>{f.q}</summary>
                  <Item item={{ text: f.a, src: f.src }} section={section} />
                </details>
              ))}
              <details className="guide-evidence">
                <summary>Suggest a correction</summary>
                <p>{correctionNotice}</p>
                <a href={correctionUrl(SITE_URL, temple.id, section.id)} target="_blank" rel="noopener noreferrer">
                  Open a draft on GitHub ↗
                </a>
              </details>
            </section>
          ))}
          <p className="guide-checked">
            {t('guideChecked', { date: new Date(`${guide.checkedOn}T00:00:00+05:30`).toLocaleDateString(locale === 'en' ? 'en-IN' : `${locale}-IN`, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }) })}
          </p>
        </div>
      )}
    </div>
  )
}
