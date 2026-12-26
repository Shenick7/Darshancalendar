import { useState } from 'react'
import {
  isPushSupported,
  needsIosHomeScreenInstall,
  sendTestPush,
  subscribeTemplePush,
  unsubscribeTemplePush,
} from '../lib/push'
import type { Translator } from '../i18n'

interface PushReminderControlProps {
  templeId: string
  templeName: string
  subscribedIds: string[]
  onSubscribedChange: (ids: string[]) => void
  variant?: 'hero' | 'sheet'
  t: Translator
}

export function PushReminderControl({
  templeId,
  templeName,
  subscribedIds,
  onSubscribedChange,
  variant = 'hero',
  t,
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
        setStatus({ tone: 'ok', text: t('pushTurnedOff', { name: templeName }) })
      } else {
        const nextIds = [...new Set([...subscribedIds, templeId])]
        const res = await subscribeTemplePush(nextIds)
        onSubscribedChange(res.templeIds)
        setStatus({
          tone: 'ok',
          text: t('pushActive', { name: templeName }),
        })
      }
    } catch (err) {
      setStatus({
        tone: 'err',
        text: err instanceof Error ? err.message : t('pushUpdateFail'),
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
        setStatus({ tone: 'ok', text: t('pushTestSent') })
      } else {
        setStatus({ tone: 'err', text: res.error || t('pushTestFail') })
      }
    } catch (err) {
      setStatus({
        tone: 'err',
        text: err instanceof Error ? err.message : t('pushTestFail'),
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
            {variant === 'hero' ? t('pushHeroTitle') : t('pushSheetTitle', { name: templeName })}
          </strong>
          <p className="muted push-sub">
            {isSubscribed
              ? subscribedIds.length === 1
                ? t('pushSubscribedOne')
                : t('pushSubscribed', { n: subscribedIds.length })
              : variant === 'hero'
                ? t('pushHeroCoverage')
                : t('pushNotSubscribed')}
          </p>
        </div>
        <div className="row push-actions">
          <button
            className={isSubscribed ? 'btn secondary' : 'btn saffron'}
            type="button"
            disabled={busy !== null || (!supported && !iosNeedsInstall)}
            onClick={() => void handleToggle()}
          >
            {busy === 'toggle' ? t('pushUpdating') : isSubscribed ? t('pushAlertsOn') : t('pushRemind')}
          </button>
          {isSubscribed ? (
            <button
              className="btn secondary"
              type="button"
              disabled={busy !== null}
              onClick={() => void handleTest()}
            >
              {busy === 'test' ? t('pushSending') : t('pushSendTest')}
            </button>
          ) : null}
        </div>
      </div>

      <p className="muted push-privacy">{t('pushPrivacy')}</p>

      {iosNeedsInstall ? (
        <p className="push-ios-tip">
          {t('pushIosTip')}
        </p>
      ) : null}

      {!supported && !iosNeedsInstall ? (
        <p className="muted push-status">
          {t('pushUnsupported')}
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
