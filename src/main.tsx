import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import './styles/tokens.css'
import './styles/app-nav.css'
import './styles/design.css'
import './styles/bookings.css'
import './styles/official-updates.css'
import './styles/sachet-alerts.css'
import './styles/ttd-alerts.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Offline temple guides: register the same service worker push reminders use.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => undefined)
  })
}
