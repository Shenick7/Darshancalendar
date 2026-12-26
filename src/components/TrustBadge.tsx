import type { TrustLabel } from '../lib/trust'

/** Status shown as icon + words (never colour alone), with a plain explanation for screen readers. */
export function TrustBadge({ trust }: { trust: TrustLabel }) {
  return (
    <span className={`badge trust trust-${trust.kind}`} title={trust.explain}>
      <span aria-hidden="true">{trust.icon}</span> {trust.label}
      <span className="sr-only">. {trust.explain}</span>
    </span>
  )
}
