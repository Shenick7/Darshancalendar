import { trustExplain, trustLabel, type Translator } from '../i18n'
import type { TrustLabel } from '../lib/trust'

/** Status shown as icon + words (never colour alone), with a plain explanation for screen readers. */
export function TrustBadge({ trust, t, explain: explainOverride, quiet }: { trust: TrustLabel; t: Translator; explain?: string; quiet?: boolean }) {
  const label = trustLabel(t, trust.kind)
  const explain = explainOverride ?? trustExplain(t, trust.kind)
  // quiet: the explanation is already said once nearby (e.g. above a list), so each badge shows only its word.
  return (
    <span className={`badge trust trust-${trust.kind}`} title={quiet ? undefined : explain}>
      <span aria-hidden="true">{trust.icon}</span> {label}
      {quiet ? null : <span className="sr-only">. {explain}</span>}
    </span>
  )
}
