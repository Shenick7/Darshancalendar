import type { Temple } from '../types'
import { dressRuleFor } from '../data/devotee'
import { templeChecklist, templeProse, type Locale, type Translator } from '../i18n'

/**
 * The family checklist: one list for the whole group, then one per person.
 * Built only from what the site already shows for the temple, plus plain,
 * general care notes for elders and children that make no claim about the temple.
 */

export type MemberKind = 'man' | 'woman' | 'boy' | 'girl'

export interface FamilyMember {
  id: string
  kind: MemberKind
  /** Only for adults. */
  senior: boolean
  name: string
}

export interface PersonList {
  id: string
  label: string
  items: string[]
}

export interface FamilyChecklist {
  common: string[]
  people: PersonList[]
}

export function isChild(kind: MemberKind): boolean {
  return kind === 'boy' || kind === 'girl'
}

/** True when the temple lists a booking meant for senior citizens. */
export function hasSeniorQuota(temple: Temple): boolean {
  return temple.quotas.some((rule) => /senior/i.test(rule.id) || /senior/i.test(rule.title))
}

export function memberLabel(member: FamilyMember, index: number, t: Translator): string {
  const kind = t(member.kind === 'man' ? 'fcMan' : member.kind === 'woman' ? 'fcWoman' : member.kind === 'boy' ? 'fcBoy' : 'fcGirl')
  const parts = [member.name.trim() || t('fcPersonN', { n: index + 1 }), kind]
  if (member.senior && !isChild(member.kind)) parts.push(t('fcSenior'))
  return parts.join(' · ')
}

export function buildFamilyChecklist(temple: Temple, members: FamilyMember[], locale: Locale, t: Translator): FamilyChecklist {
  const dress = dressRuleFor(temple.id)
  const generalDress = templeProse(locale, temple, 'dressCode')
  const domain = temple.officialDomain
  const common = [...templeChecklist(locale, temple), `${t('fcPhones')}: ${templeProse(locale, temple, 'lockerRules')}`]

  const people = members.map((member, index) => {
    const items: string[] = []
    if (isChild(member.kind)) {
      items.push((temple.domainUnconfirmed ? t('checkerUnconfirmedTitle') : t('fcIdChild', { domain })))
      items.push(t('fcDressChild'))
      items.push(t('fcChildNote'))
    } else {
      items.push(t('fcIdAdult'))
      if (dress && locale === 'en') items.push(`${t(member.kind === 'man' ? 'dressMen' : 'dressWomen')}: ${member.kind === 'man' ? dress.men.wear : dress.women.wear}.`)
      else items.push(generalDress)
      if (member.senior) {
        items.push(hasSeniorQuota(temple) ? t('fcSeniorQuota') : (temple.domainUnconfirmed ? t('checkerUnconfirmedTitle') : t('fcSeniorAsk', { domain })))
        items.push(t('fcSeniorMeds'))
      }
    }
    return { id: member.id, label: memberLabel(member, index, t), items }
  })
  return { common, people }
}
