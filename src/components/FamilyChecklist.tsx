import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Temple } from '../types'
import { displayTempleName, type I18nProps } from '../i18n'
import { buildFamilyChecklist, isChild, type FamilyMember, type MemberKind } from '../lib/familyChecklist'
import { SITE_URL } from '../lib/site'

let nextId = 3

function newMember(kind: MemberKind): FamilyMember {
  nextId += 1
  return { id: `m${nextId}`, kind, senior: false, name: '' }
}

/**
 * "Family checklist": add who is going and each person gets their own list to tick,
 * with a print button. Names stay on the page only; nothing is saved or sent.
 */
export function FamilyChecklist({ temple, locale, t }: { temple: Temple } & I18nProps) {
  const baseId = useId()
  const [members, setMembers] = useState<FamilyMember[]>([
    { id: 'm1', kind: 'man', senior: false, name: '' },
    { id: 'm2', kind: 'woman', senior: false, name: '' },
  ])
  const [ticked, setTicked] = useState<Record<string, boolean>>({})
  const [printing, setPrinting] = useState(false)
  const list = buildFamilyChecklist(temple, members, locale, t)

  const update = (id: string, change: Partial<FamilyMember>) =>
    setMembers((current) => current.map((member) => (member.id === id ? { ...member, ...change } : member)))

  useEffect(() => {
    if (!printing) return
    document.body.classList.add('printing-family')
    const done = () => setPrinting(false)
    window.addEventListener('afterprint', done)
    const timer = window.setTimeout(() => window.print(), 60)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('afterprint', done)
      document.body.classList.remove('printing-family')
    }
  }, [printing])

  const tickBox = (key: string, text: string) => (
    <li key={key}>
      <label className="fc-tick">
        <input type="checkbox" checked={Boolean(ticked[key])} onChange={(event) => setTicked((current) => ({ ...current, [key]: event.target.checked }))} />
        <span>{text}</span>
      </label>
    </li>
  )

  return (
    <details className="yatra-maker family-checklist">
      <summary>
        <span aria-hidden="true">✅</span> {t('fcTitle')}
      </summary>
      <p className="muted small">{t('fcIntro')}</p>
      <ul className="fc-members">
        {members.map((member, index) => (
          <li key={member.id} className="fc-member">
            <label className="sr-only" htmlFor={`${baseId}-${member.id}-name`}>
              {t('fcName')}
            </label>
            <input
              id={`${baseId}-${member.id}-name`}
              type="text"
              autoComplete="off"
              placeholder={t('fcName')}
              value={member.name}
              maxLength={40}
              onChange={(event) => update(member.id, { name: event.target.value })}
            />
            <label className="sr-only" htmlFor={`${baseId}-${member.id}-kind`}>
              {t('fcKind')}
            </label>
            <select
              id={`${baseId}-${member.id}-kind`}
              value={member.kind}
              onChange={(event) => {
                const kind = event.target.value as MemberKind
                update(member.id, { kind, senior: isChild(kind) ? false : member.senior })
              }}
            >
              <option value="man">{t('fcMan')}</option>
              <option value="woman">{t('fcWoman')}</option>
              <option value="boy">{t('fcBoy')}</option>
              <option value="girl">{t('fcGirl')}</option>
            </select>
            {!isChild(member.kind) ? (
              <label className="fc-senior">
                <input type="checkbox" checked={member.senior} onChange={(event) => update(member.id, { senior: event.target.checked })} />
                {t('fcSenior')}
              </label>
            ) : null}
            {members.length > 1 ? (
              <button
                type="button"
                className="btn secondary fc-remove"
                aria-label={`${t('fcRemove')}: ${t('fcPersonN', { n: index + 1 })}`}
                onClick={() => setMembers((current) => current.filter((item) => item.id !== member.id))}
              >
                ✕
              </button>
            ) : null}
          </li>
        ))}
      </ul>
      <div className="row">
        {members.length < 12 ? (
          <button className="btn secondary" type="button" onClick={() => setMembers((current) => [...current, newMember('woman')])}>
            + {t('fcAdd')}
          </button>
        ) : null}
        <button className="btn" type="button" onClick={() => setPrinting(true)}>
          <span className="btn-icon" aria-hidden="true">🖨</span>
          {t('fcPrint')}
        </button>
      </div>

      <h3 className="fc-head">{t('fcWhole')}</h3>
      <ul className="fc-list">{list.common.map((item, index) => tickBox(`c${index}`, item))}</ul>
      {list.people.map((person) => (
        <div key={person.id}>
          <h3 className="fc-head">{person.label}</h3>
          <ul className="fc-list">{person.items.map((item, index) => tickBox(`${person.id}-${index}`, item))}</ul>
        </div>
      ))}

      {printing
        ? createPortal(
            <section className="family-sheet" lang={locale}>
              <h1>
                {t('fcTitle')} · {displayTempleName(locale, temple).name}
              </h1>
              <p className="vs-unofficial">{(temple.domainUnconfirmed ? t('checkerUnconfirmedTitle') : t('visitSheetUnofficial', { domain: temple.officialDomain }))}</p>
              <h2>{t('fcWhole')}</h2>
              <ul className="vs-ticks">
                {list.common.map((item) => (
                  <li key={item}>
                    <span className="vs-box" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              {list.people.map((person) => (
                <div key={person.id} className="fs-person">
                  <h2>{person.label}</h2>
                  <ul className="vs-ticks">
                    {person.items.map((item) => (
                      <li key={item}>
                        <span className="vs-box" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <footer className="vs-foot">
                <p>Darshan Slot · A Shenick Jain Product · {SITE_URL.replace(/^https?:\/\//, '')}</p>
              </footer>
            </section>,
            document.body,
          )
        : null}
    </details>
  )
}
