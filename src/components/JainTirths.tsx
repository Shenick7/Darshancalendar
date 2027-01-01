import { displayTempleName, type DictKey, type I18nProps } from '../i18n'
import type { Temple } from '../types'
import { TempleSketch } from './TempleSketch'
import { SachetCardFlag } from './SachetAlerts'
import { groupByState } from '../lib/jainTirths'
import '../styles/jain.css'

/** State headings for the Jain tirths view, in the order the tirths are listed. */
const STATE_KEY: Record<string, DictKey> = {
  Gujarat: 'stateGujarat',
  Rajasthan: 'stateRajasthan',
  Jharkhand: 'stateJharkhand',
  Bihar: 'stateBihar',
  'Uttar Pradesh': 'stateUttarPradesh',
  Karnataka: 'stateKarnataka',
  Telangana: 'stateTelangana',
  'Madhya Pradesh': 'stateMadhyaPradesh',
}

export function JainTirthGroups({ temples, onOpenTemple, locale, t }: { temples: Temple[]; onOpenTemple: (id: string) => void } & I18nProps) {
  return (
    <div className="jain-groups">
      {groupByState(temples).map((group) => (
        <section key={group.state} className="jain-group" aria-labelledby={`jain-${group.state.replace(/\s+/g, '-')}`}>
          <h3 id={`jain-${group.state.replace(/\s+/g, '-')}`} className="jain-state">
            {STATE_KEY[group.state] ? t(STATE_KEY[group.state]) : group.state}
          </h3>
          <ul className="finder-results">
            {group.temples.map((temple) => {
              const names = displayTempleName(locale, temple)
              return (
                <li key={temple.id}>
                  <button type="button" className="finder-btn" onClick={() => onOpenTemple(temple.id)}>
                    <TempleSketch templeId={temple.id} className="finder-sketch" />
                    <strong>{names.short}</strong>
                    <span>{names.place}</span>
                    <SachetCardFlag templeId={temple.id} t={t} />
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
