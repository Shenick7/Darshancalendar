import { useEffect, useState } from 'react'
import { BOTTOM_NAV_ITEMS, activeTab, type BottomNavItem } from '../lib/bottomNav'
import type { Translator } from '../i18n'
import '../styles/bottom-nav.css'

function TabIcon({ icon }: { icon: BottomNavItem['icon'] }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icon === 'home' && (
        <>
          <path d="M4 11 12 4l8 7" />
          <path d="M6 10v9h12v-9" />
          <path d="M10 19v-5h4v5" />
        </>
      )}
      {icon === 'dates' && (
        <>
          <rect x="4" y="5.5" width="16" height="14" rx="2" />
          <path d="M4 10h16M9 3.5v4M15 3.5v4" />
          <path d="M8 14h2M14 14h2M8 17h2" />
        </>
      )}
      {icon === 'festivals' && (
        <>
          <path d="M12 4c1.6 2 2.2 3.6 2.2 4.8a2.2 2.2 0 0 1-4.4 0C9.8 7.6 10.4 6 12 4Z" />
          <path d="M5 14c1.5 3 4 4.5 7 4.5s5.5-1.5 7-4.5Z" />
          <path d="M12 11.5V14" />
        </>
      )}
      {icon === 'plan' && (
        <>
          <circle cx="6" cy="6" r="2" />
          <circle cx="18" cy="18" r="2" />
          <path d="M8 6h6a3 3 0 0 1 0 6h-4a3 3 0 0 0 0 6h6" />
        </>
      )}
      {icon === 'temples' && (
        <>
          <path d="M12 3v2" />
          <path d="M9 9 12 5l3 4" />
          <path d="M7 13 9 9h6l2 4" />
          <path d="M5 20l2-7h10l2 7Z" />
          <path d="M11 20v-3h2v3" />
        </>
      )}
    </svg>
  )
}

export function BottomNav({ t }: { t: Translator }) {
  const [current, setCurrent] = useState(BOTTOM_NAV_ITEMS[0].id)

  useEffect(() => {
    let frame = 0
    const measure = () => {
      frame = 0
      const line = window.innerHeight * 0.4
      const tops = BOTTOM_NAV_ITEMS.slice(1).map((item) => {
        const el = document.getElementById(item.target)
        return { id: item.id, top: el ? el.getBoundingClientRect().top : null }
      })
      setCurrent(activeTab(tops, line))
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <nav className="bottom-nav" aria-label={t('tabBarLabel')}>
      {BOTTOM_NAV_ITEMS.map((item) => (
        <a
          key={item.id}
          href={`#${item.target}`}
          className={`bottom-nav-item${current === item.id ? ' active' : ''}`}
          aria-current={current === item.id ? 'location' : undefined}
          onClick={(event) => {
            const el = document.getElementById(item.target)
            if (!el) return
            event.preventDefault()
            const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
            if (item.target === 'main') window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
            else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
            window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#${item.target}`)
            setCurrent(item.id)
          }}
        >
          <TabIcon icon={item.icon} />
          <span>{t(item.label)}</span>
        </a>
      ))}
    </nav>
  )
}
