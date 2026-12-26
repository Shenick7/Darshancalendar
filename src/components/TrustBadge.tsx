import { trustExplain, trustLabel, type Translator } from '../i18n'
import type { TrustLabel } from '../lib/trust'

/** Status shown as icon + words (never colour alone), with a plain explanation for screen readers. */
export function TrustBadge({ trust, t, explain: explainOverride }: { trust: TrustLabel; t: Translator; explain?: string }) {
  const label = trustLabel(t, trust.kind)
  const explain = explainOverride ?? trustExplain(t, trust.kind)
  return (
    <span className={`badge trust trust-${trust.kind}`} title={explain}>
      <span aria-hidden="true">{trust.icon}</span> {label}
      <span className="sr-only">. {explain}</span>
    </span>
  )
}
