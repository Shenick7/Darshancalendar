import { useMemo, useState } from 'react'
import type { Garment } from '../data/dress'
import { dressRulesFor } from '../data/dress'
import { crowdForDay } from '../lib/crowd'
import { getIstParts } from '../lib/ist'
import { intlTag, localizeReasons, type Locale, type Translator } from '../i18n'
import type { Temple } from '../types'

const GARMENT_KEY: Record<Garment, Parameters<Translator>[0]> = {
  dhoti: 'garmentDhoti', mundu: 'garmentMundu', setMundu: 'garmentSetMundu',
  saree: 'garmentSaree', halfSaree: 'garmentHalfSaree', salwar: 'garmentSalwar',
  kurtaPyjama: 'garmentKurtaPyjama', formal: 'garmentFormal', modest: 'garmentModest',
  black: 'garmentBlack', irumudi: 'garmentIrumudi', headCover: 'garmentHeadCover',
  warm: 'garmentWarm', trek: 'garmentTrek', scarf: 'garmentScarf',
  shorts: 'garmentShorts', sleeveless: 'garmentSleeveless', jeans: 'garmentJeans',
  tshirt: 'garmentTshirt', beachwear: 'garmentBeachwear', western: 'garmentWestern',
  revealing: 'garmentRevealing', shirt: 'garmentShirt',
}

/** Respectful garment illustration — clothes only, never people or photos. */
export function GarmentArt({ garment }: { garment: Garment }) {
  const cloth = garment === 'black' ? '#2b2b30' : garment === 'saree' || garment === 'halfSaree' ? '#a83246' : garment === 'setMundu' ? '#f7ecd2' : '#f4e3c2'
  const trim = garment === 'black' ? '#d97706' : '#b8860b'
  const stroke = 'currentColor'
  return (
    <svg viewBox="0 0 48 56" width="44" height="52" aria-hidden="true" focusable="false">
      {(garment === 'dhoti' || garment === 'mundu' || garment === 'black') && (
        <>
          <path d="M14 6h20l3 44H26l-2-30-2 30H11Z" fill={cloth} stroke={stroke} strokeWidth="1.6" />
          <path d="M13 14h22" stroke={trim} strokeWidth="3" />
          {garment === 'black' && <circle cx="24" cy="24" r="5" fill="none" stroke={trim} strokeWidth="2" strokeDasharray="2.5 2.5" />}
        </>
      )}
      {(garment === 'saree' || garment === 'halfSaree' || garment === 'setMundu') && (
        <>
          <path d="M24 4c7 9 9 24 6 46H18c-3-22-1-37 6-46Z" fill={cloth} stroke={stroke} strokeWidth="1.6" />
          <path d="M17 22c5 4 9 4 14 0" fill="none" stroke={trim} strokeWidth="3" />
          <path d="M18 44h12" stroke={trim} strokeWidth="3" />
        </>
      )}
      {(garment === 'salwar' || garment === 'kurtaPyjama' || garment === 'modest' || garment === 'warm' || garment === 'trek') && (
        <>
          <path d="M17 5h14l4 16-3 4v25h-7V32h-2v18h-7V25l-3-4Z" fill={cloth} stroke={stroke} strokeWidth="1.6" />
          <path d="M17 5l7 7 7-7" fill="none" stroke={trim} strokeWidth="2.4" />
          {garment === 'salwar' && <path d="M14 8c6 10 14 10 20 0" fill="none" stroke="#a83246" strokeWidth="3" />}
          {garment === 'warm' && <path d="M15 20h18M16 28h16" stroke={trim} strokeWidth="2.4" />}
        </>
      )}
      {garment === 'formal' && (
        <>
          <path d="M16 5h16l3 15-4 3v27h-6V30h-2v20h-6V23l-4-3Z" fill="#dbe4f0" stroke={stroke} strokeWidth="1.6" />
          <path d="M24 5v18" stroke={stroke} strokeWidth="1.6" />
        </>
      )}
      {garment === 'irumudi' && (
        <>
          <path d="M12 22c0-8 5-13 12-13s12 5 12 13c0 14-5 24-12 24S12 36 12 22Z" fill="#7a4a21" stroke={stroke} strokeWidth="1.6" />
          <path d="M18 10c2-4 10-4 12 0" fill="none" stroke={stroke} strokeWidth="2.4" />
          <path d="M13 26h22" stroke={trim} strokeWidth="3" />
        </>
      )}
      {(garment === 'headCover' || garment === 'scarf') && (
        <>
          <path d="M10 26c0-12 6-20 14-20s14 8 14 20l-4 22H14Z" fill="#e8871e" stroke={stroke} strokeWidth="1.6" />
          <ellipse cx="24" cy="26" rx="7" ry="9" fill="var(--paper, #fff)" stroke={stroke} strokeWidth="1.6" />
        </>
      )}
      {(garment === 'shorts' || garment === 'beachwear') && (
        <path d="M13 12h22l2 24H26l-2-12-2 12H11Z" fill="#7fb3d5" stroke={stroke} strokeWidth="1.6" />
      )}
      {(garment === 'sleeveless' || garment === 'tshirt' || garment === 'shirt' || garment === 'western' || garment === 'revealing') && (
        <>
          <path d="M17 8l-8 10 7 4v26h16V22l7-4-8-10c-4 3-10 3-14 0Z" fill="#c9c9c9" stroke={stroke} strokeWidth="1.6" />
          {garment === 'sleeveless' && <path d="M17 8l-3 14M31 8l3 14" stroke={stroke} strokeWidth="1.6" fill="none" />}
        </>
      )}
      {garment === 'jeans' && (
        <path d="M14 6h20l2 44h-9l-3-30-3 30h-9Z" fill="#3b5bdb" stroke={stroke} strokeWidth="1.6" />
      )}
    </svg>
  )
}

export function DressVisual({ temple, t, onFullText }: { temple: Temple; t: Translator; onFullText: () => void }) {
  const rules = dressRulesFor(temple.id)
  return (
    <div className="dress-visual">
      <div className="dress-row">
        <span className="dress-verdict ok">✓ {t('dressAllowed')}</span>
        <div className="garments">
          {rules.allowed.map((g) => (
            <figure key={g} className="garment">
              <GarmentArt garment={g} />
              <figcaption>{t(GARMENT_KEY[g])}</figcaption>
            </figure>
          ))}
        </div>
      </div>
      {rules.notAllowed.length > 0 ? (
        <div className="dress-row">
          <span className="dress-verdict no">✕ {t('dressNotAllowed')}</span>
          <div className="garments">
            {rules.notAllowed.map((g) => (
              <figure key={g} className="garment not-allowed">
                <GarmentArt garment={g} />
                <figcaption>{t(GARMENT_KEY[g])}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      ) : null}
      <button type="button" className="btn secondary" onClick={onFullText}>
        {t('dressFullText')}
      </button>
    </div>
  )
}

const PICTOGRAMS: Array<{ key: Parameters<Translator>[0]; path: string }> = [
  { key: 'picId', path: 'M4 7h16v10H4zM8 10a2 2 0 1 1 0 .01M12 15c1.6-1.6 4.4-1.6 6 0' },
  { key: 'picLocker', path: 'M6 21V8a6 6 0 0 1 12 0v13M4 21h16M12 14v3' },
  { key: 'picPhone', path: 'M8 3h8v18H8zM11 18h2' },
  { key: 'picFootwear', path: 'M3 17c4 0 6-1 8-4l2 3c3 1 6 1 8 1v3H3z' },
  { key: 'picPrasadam', path: 'M5 12h14a7 7 0 0 1-14 0ZM12 5c0-2 2-2 3-3' },
]

export function PictogramChecklist({ t }: { t: Translator }) {
  return (
    <div>
      <h3 className="sub-title">{t('carryTitle')}</h3>
      <ul className="pictograms">
        {PICTOGRAMS.map((item) => (
          <li key={item.key}>
            <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={item.path} />
            </svg>
            <span>{t(item.key)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function CrowdStrip({ temple, locale, t }: { temple: Temple; locale: Locale; t: Translator }) {
  const days = useMemo(() => {
    const today = getIstParts()
    return Array.from({ length: 30 }, (_, i) => {
      const date = new Date(Date.UTC(today.year, today.month - 1, today.day + i))
      return crowdForDay(temple, date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate())
    })
  }, [temple])
  const [selected, setSelected] = useState(0)
  const fmt = new Intl.DateTimeFormat(intlTag(locale), { day: 'numeric', month: 'short', timeZone: 'UTC' })
  const levelKey = (level: string) =>
    level === 'calm' ? 'crowdCalm' : level === 'moderate' ? 'crowdModerate' : level === 'high' ? 'crowdHigh' : level === 'extreme' ? 'crowdExtreme' : 'crowdClosed'
  const current = days[selected]
  return (
    <div>
      <h3 className="sub-title">{t('crowdNext30')}</h3>
      <div className="crowd-strip" role="group" aria-label={t('crowdNext30')}>
        {days.map((day, i) => (
          <button
            key={day.date}
            type="button"
            className={`crowd-dot dot-${day.level}${i === selected ? ' selected' : ''}`}
            aria-pressed={i === selected}
            aria-label={`${fmt.format(new Date(`${day.date}T00:00:00Z`))} · ${t(levelKey(day.level))}`}
            onClick={() => setSelected(i)}
          />
        ))}
      </div>
      <p className="note" role="status">
        {fmt.format(new Date(`${current.date}T00:00:00Z`))} · {t(levelKey(current.level))}
        {current.reasons.length ? ` · ${localizeReasons(locale, current.reasons).join(' · ')}` : ''}
      </p>
      <p className="muted">{t('crowdTapDay')}</p>
    </div>
  )
}

export function QuotaTimeline({ t, openingLabel, darshanLabel }: { t: Translator; openingLabel: string; darshanLabel: string }) {
  return (
    <ol className="quota-timeline" aria-label={`${t('timelineToday')} → ${t('timelineOpening')} → ${t('timelineDarshan')}`}>
      <li><span className="tl-dot" /><strong>{t('timelineToday')}</strong></li>
      <li><span className="tl-dot active" /><strong>{t('timelineOpening')}</strong><small>{openingLabel}</small></li>
      <li><span className="tl-dot" /><strong>{t('timelineDarshan')}</strong><small>{darshanLabel}</small></li>
    </ol>
  )
}
