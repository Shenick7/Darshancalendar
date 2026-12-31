import { useRef } from 'react'
import type { Translator } from '../i18n'
import { SHEET_TABS, type SheetTab } from '../lib/sheetTabs'
import '../styles/sheet-tabs.css'

export type { SheetTab }

const LABEL = {
  overview: 'stTabOverview',
  guide: 'stTabGuide',
  book: 'stTabBook',
  visit: 'stTabVisit',
  festivals: 'stTabFestivals',
} as const

/** Four tabs across the temple sheet. Arrow keys, Home and End move between them (WAI-ARIA tabs pattern). */
export function SheetTabs({ current, onChange, t }: { current: SheetTab; onChange: (tab: SheetTab) => void; t: Translator }) {
  const refs = useRef<Partial<Record<SheetTab, HTMLButtonElement | null>>>({})
  const move = (to: SheetTab) => {
    onChange(to)
    refs.current[to]?.focus()
  }
  return (
    <div className="sheet-tabs" role="tablist" aria-label={t('stTabsLabel')}>
      {SHEET_TABS.map((tab, index) => (
        <button
          key={tab}
          ref={(el) => {
            refs.current[tab] = el
          }}
          type="button"
          role="tab"
          id={`sheet-tab-${tab}`}
          aria-selected={current === tab}
          aria-controls={`sheet-panel-${tab}`}
          tabIndex={current === tab ? 0 : -1}
          className={`sheet-tab${current === tab ? ' active' : ''}`}
          onClick={() => onChange(tab)}
          onKeyDown={(event) => {
            const last = SHEET_TABS.length - 1
            if (event.key === 'ArrowRight') move(SHEET_TABS[index === last ? 0 : index + 1])
            else if (event.key === 'ArrowLeft') move(SHEET_TABS[index === 0 ? last : index - 1])
            else if (event.key === 'Home') move(SHEET_TABS[0])
            else if (event.key === 'End') move(SHEET_TABS[last])
            else return
            event.preventDefault()
          }}
        >
          {t(LABEL[tab])}
        </button>
      ))}
    </div>
  )
}
