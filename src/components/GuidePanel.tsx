import { useEffect, useState } from 'react'
import type { Temple } from '../types'
import type { I18nProps } from '../i18n'
import { GUIDE_TOC } from '../data/guides/toc'
import { guideSectionTitle, type GuideItem, type GuideSection, type TempleGuide } from '../data/guides/types'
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

export function hasGuide(templeId: string): boolean {
  return Boolean(GUIDE_TOC[templeId]?.length)
}

function Refs({ item, section }: { item: { src: number[] }; section: GuideSection }) {
  const refs = item.src.map((i) => section.sources[i]).filter(Boolean)
  if (!refs.length) return null
  return (
    <span className="guide-refs">
      {refs.map((ref, n) => (
        <a key={n} href={ref.url} target="_blank" rel="noopener noreferrer" title={ref.label}>
          {ref.label}
        </a>
      ))}
    </span>
  )
}

function Item({ item, section }: { item: GuideItem; section: GuideSection }) {
  return (
    <>
      {item.text} <Refs item={item} section={section} />
    </>
  )
}

/** The temple's pilgrim guide inside the sheet: section list on top, every line linked to its official page. */
export function GuidePanel({ temple, locale, t }: { temple: Temple } & I18nProps) {
  const [guide, setGuide] = useState<TempleGuide | null>(null)
  const [failed, setFailed] = useState(false)
  const toc = GUIDE_TOC[temple.id] ?? []

  useEffect(() => {
    let live = true
    const key = `../data/guides/${temple.id}.ts`
    const load = LOADERS[key]
    if (!load) {
      setFailed(true)
      return
    }
    load()
      .then((mod) => {
        if (!live) return
        const found = pickGuide(mod, temple.id)
        if (found) setGuide(found)
        else setFailed(true)
      })
      .catch(() => live && setFailed(true))
    return () => {
      live = false
    }
  }, [temple.id])

  const staticPage = `/temple/${temple.id}/#guide`
  return (
    <div className="guide-panel">
      <p className="guide-lead">{t('guideCardBody', { n: toc.length })}</p>
      {locale !== 'en' ? <p className="guide-lang">{t('guideCardEnglish')}</p> : null}
      <nav className="guide-toc" aria-label={t('guideCardTitle')}>
        <ul>
          {toc.map((id) => (
            <li key={id}>
              <a href={`#gp-${id}`} lang="en">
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
          {guide.sections.map((section) => (
            <section key={section.id} id={`gp-${section.id}`} className="guide-section" aria-labelledby={`gp-h-${section.id}`}>
              <h3 id={`gp-h-${section.id}`}>{guideSectionTitle(section.id)}</h3>
              {section.paras?.map((p, i) => (
                <p key={`p${i}`}>
                  <Item item={p} section={section} />
                </p>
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
                  <p>
                    {f.a} <Refs item={f} section={section} />
                  </p>
                </details>
              ))}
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
