import { useState } from 'react'
import type { Translator } from '../i18n'
import type { Temple } from '../types'
import { collectionsFor } from '../data/collections'
import { JOURNAL_KEY, parseJournal, toggleVisit } from '../lib/journal'
import { TEMPLES } from '../data/temples'

function readJournal() {
  try {
    return parseJournal(window.localStorage.getItem(JOURNAL_KEY), TEMPLES)
  } catch {
    return {}
  }
}

/**
 * Inside a temple's page: which pilgrim collections it belongs to (each with its government
 * source) and a tick for "I have had darshan here", which writes to the same journal as before.
 */
export function TempleBelongs({ temple, t }: { temple: Temple; t: Translator }) {
  const [journal, setJournal] = useState(readJournal)
  const visited = journal[temple.id]
  const collections = collectionsFor(temple.id)

  const toggle = () => {
    const today = new Date().toISOString().slice(0, 10)
    const next = toggleVisit(readJournal(), temple.id, today)
    try {
      window.localStorage.setItem(JOURNAL_KEY, JSON.stringify(next))
    } catch {
      /* private mode */
    }
    setJournal(next)
  }

  return (
    <div className="belongs">
      {collections.length > 0 ? (
        <ul className="belongs-list">
          {collections.map((collection) => {
            const member = collection.members.find((m) => m.templeId === temple.id)
            return (
              <li key={collection.id}>
                <a href={member?.source.url} target="_blank" rel="noopener noreferrer" title={member?.source.label}>
                  {collection.id === 'jyotirlinga' ? t('colMemberJyoti') : t('colMemberCharDham')} ↗
                </a>
              </li>
            )
          })}
        </ul>
      ) : null}
      <label className="belongs-visit">
        <input type="checkbox" checked={Boolean(visited)} onChange={toggle} />
        <span>
          {t('jnHereMark')}
          {visited ? <small> · {t('jnVisitedOn', { date: visited })}</small> : null}
        </span>
      </label>
    </div>
  )
}
