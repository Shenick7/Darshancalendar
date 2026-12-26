import { useState } from 'react'
import {
  isPushSupported,
  needsIosHomeScreenInstall,
  sendTestPush,
  subscribeTemplePush,
  unsubscribeTemplePush,
} from '../lib/push'

interface PushReminderControlProps {
  templeId: string
  templeName: string
  subscribedIds: string[]
  onSubscribedChange: (ids: string[]) => void
  variant?: 'hero' | 'sheet'
}

export function PushReminderControl({
  templeId,
  templeName,
  subscribedIds,
  onSubscribedChange,
  variant = 'hero',
}: PushReminderControlProps) {
  const [busy, setBusy] = useState<'toggle' | 'test' | null>(null)
  const [status, setStatus] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null)

  const iosNeedsInstall = needsIosHomeScreenInstall()
  const supported = isPushSupported()
  const isSubscribed = subscribedIds.includes(templeId)

  const handleToggle = async () => {
    setBusy('toggle')
    setStatus(null)
    try {
      if (isSubscribed) {
        const res = await unsubscribeTemplePush(templeId)
        onSubscribedChange(res.templeIds)
        setStatus({ tone: 'ok', text: `Phone alerts turned off for ${templeName}.` })
      } else {
        const nextIds = [...new Set([...subscribedIds, templeId])]
        const res = await subscribeTemplePush(nextIds)
        onSubscribedChange(res.templeIds)
        setStatus({
          tone: 'ok',
          text: `Alerts active for ${templeName} — you will get a lock-screen reminder 24h & 15m before IST opening.`,
        })
      }
    } catch (err) {
      setStatus({
        tone: 'err',
        text: err instanceof Error ? err.message : 'Could not update phone reminders.',
      })
    } finally {
      setBusy(null)
    }
  }

  const handleTest = async () => {
    setBusy('test')
    setStatus(null)
    try {
      const res = await sendTestPush()
      if (res.ok) {
        setStatus({ tone: 'ok', text: 'Test alert sent — check your phone notifications.' })
      } else {
        setStatus({ tone: 'err', text: res.error || 'Could not send test alert.' })
      }
    } catch (err) {
      setStatus({
        tone: 'err',
        text: err instanceof Error ? err.message : 'Could not send test alert.',
      })
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className={`push-box ${variant === 'sheet' ? 'push-box-sheet' : 'push-box-hero'}`}>
      <div className="push-box-head">
        <div>
          <strong>
            {variant === 'hero'
              ? 'Free lock-screen quota alerts (24h & 15m before IST)'
              : `Phone alerts for ${templeName}`}
          </strong>
          <p className="muted push-sub">
            {isSubscribed
              ? `Subscribed on this device (${subscribedIds.length} shrine${subscribedIds.length === 1 ? '' : 's'}). No login or phone number.`
              : variant === 'hero'
                ? 'Covers Tirumala’s 19th–24th monthly quotas and Sabarimala releases. No login, and it works even when the tab is closed.'
                : 'Native browser push — zero login, zero WhatsApp fees, works even when the tab is closed.'}
          </p>
        </div>
        <div className="row push-actions">
          <button
            className={isSubscribed ? 'btn secondary' : 'btn saffron'}
            type="button"
            disabled={busy !== null || (!supported && !iosNeedsInstall)}
            onClick={() => void handleToggle()}
          >
            {busy === 'toggle'
              ? 'Updating…'
              : isSubscribed
                ? '✓ Alerts on · Turn off'
                : '🔔 Remind me on this phone'}
          </button>
          {isSubscribed ? (
            <button
              className="btn secondary"
              type="button"
              disabled={busy !== null}
              onClick={() => void handleTest()}
            >
              {busy === 'test' ? 'Sending…' : 'Send test alert'}
            </button>
          ) : null}
        </div>
      </div>

      <p className="muted push-privacy">
        Turning alerts on saves this browser&rsquo;s push address (no name or phone number) on our reminder server for up to 180 days.
        Turning them off deletes it.
      </p>

      {iosNeedsInstall ? (
        <p className="push-ios-tip">
          On iPhone, tap Share → Add to Home Screen first for lock-screen alerts.
        </p>
      ) : null}

      {!supported && !iosNeedsInstall ? (
        <p className="muted push-status">
          This browser does not support Web Push — use the Google Calendar or .ics reminder buttons below.
        </p>
      ) : null}

      {status ? (
        <p className={`push-status ${status.tone === 'err' ? 'push-status-err' : 'push-status-ok'}`} role="status">
          {status.text}
        </p>
      ) : null}
    </div>
  )
}
