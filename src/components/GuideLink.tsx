import type { Temple } from '../types'
import type { I18nProps } from '../i18n'
import { GUIDE_TOC } from '../data/guides/toc'
import { guideSectionTitle, type GuideSectionId } from '../data/guides/types'

/** The sections a pilgrim most often needs, linked straight from the sheet. */
const QUICK: GuideSectionId[] = ['know', 'darshan', 'stay', 'access']

/**
 * A small card in the temple sheet that opens the full pilgrim guide on the temple's
 * static page. The guide text stays out of the app bundle.
 */
export function GuideLink({ temple, locale, t }: { temple: Temple } & I18nProps) {
  const sections = GUIDE_TOC[temple.id]
  if (!sections?.length) return null
  const base = `/temple/${temple.id}/`
  const quick = QUICK.filter((id) => sections.includes(id))
  return (
    <aside className="guide-link" aria-labelledby={`guide-link-${temple.id}`}>
      <h3 id={`guide-link-${temple.id}`} className="section-title">
        {t('guideCardTitle')}
      </h3>
      <p>{t('guideCardBody', { n: sections.length })}</p>
      {locale !== 'en' ? <p className="guide-link-lang">{t('guideCardEnglish')}</p> : null}
      <ul className="guide-link-chips">
        {quick.map((id) => (
          <li key={id}>
            <a href={`${base}#guide-${id}`} lang="en">
              {guideSectionTitle(id)}
            </a>
          </li>
        ))}
      </ul>
      <a className="btn secondary" href={`${base}#guide`}>
        {t('guideCardOpen')}
      </a>
    </aside>
  )
}
