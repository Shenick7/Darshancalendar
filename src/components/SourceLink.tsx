import type { Translator } from '../i18n'

/** Link to the notice or news report a date rests on. Renders nothing when there is none. */
export function SourceLink({ url, t, bare = false }: { url?: string; t: Translator; bare?: boolean }) {
  if (!url || !/^https:\/\//.test(url)) return null
  return (
    <>
      {bare ? null : ' · '}
      <a className="source-link" href={url} target="_blank" rel="noopener noreferrer">
        {t('sourceLink')} ↗
      </a>
    </>
  )
}
