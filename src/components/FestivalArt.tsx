import { motifFor, type FestivalMotif } from '../lib/festivalMotif'

/**
 * Small original line drawings for festival seasons. They show the season, not a deity:
 * a lamp on a hill, a crescent over bilva leaves, colour splashes, a wheat sheaf, diyas,
 * a chariot wheel, and a marigold garland for everything else.
 */
const INK = '#7a2a1d'
const GOLD = '#c8952e'
const SAFFRON = '#e07b24'

function Motif({ motif }: { motif: FestivalMotif }) {
  switch (motif) {
    case 'jyothi':
      return (
        <g>
          <path d="M8 58 L44 22 L66 40 L84 26 L112 58 Z" fill="#f3e6cf" stroke={GOLD} strokeWidth="2" strokeLinejoin="round" />
          <path d="M84 20 C80 14 84 8 84 4 C88 9 90 14 84 20 Z" fill={SAFFRON} />
          <circle cx="30" cy="12" r="2.5" fill={GOLD} />
          <path d="M30 4 V20 M22 12 H38" stroke={GOLD} strokeWidth="1.2" />
        </g>
      )
    case 'shivaratri':
      return (
        <g fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round">
          <path d="M66 6 A16 16 0 1 0 80 30 A12 12 0 1 1 66 6 Z" fill="#f3e6cf" stroke={GOLD} />
          <path d="M40 56 C34 46 34 38 40 30 C46 38 46 46 40 56 Z" fill="#e7efd9" />
          <path d="M40 56 C30 52 24 46 22 38 C32 40 38 46 40 56 Z" fill="#e7efd9" />
          <path d="M40 56 C50 52 56 46 58 38 C48 40 42 46 40 56 Z" fill="#e7efd9" />
        </g>
      )
    case 'holi':
      return (
        <g>
          <circle cx="30" cy="34" r="14" fill="#e9a0b7" opacity="0.85" />
          <circle cx="54" cy="24" r="11" fill="#f2c14e" opacity="0.85" />
          <circle cx="74" cy="38" r="13" fill="#7fb7d9" opacity="0.85" />
          <circle cx="96" cy="26" r="9" fill="#9ccf8a" opacity="0.85" />
          <circle cx="50" cy="50" r="5" fill={SAFFRON} opacity="0.85" />
        </g>
      )
    case 'sankranti':
      return (
        <g stroke={INK} strokeWidth="2" fill="none" strokeLinejoin="round">
          <path d="M60 6 L80 26 L60 46 L40 26 Z" fill="#f2c14e" />
          <path d="M60 6 V46 M40 26 H80" strokeWidth="1.2" />
          <path d="M60 46 C56 52 64 54 60 60" strokeWidth="1.2" />
          <path d="M18 58 L30 8 M26 58 L36 10" stroke={GOLD} strokeWidth="3" />
        </g>
      )
    case 'harvest':
      return (
        <g stroke={GOLD} strokeWidth="2" fill="none" strokeLinecap="round">
          <path d="M60 58 V20 M60 58 L44 18 M60 58 L76 18" />
          {[20, 28, 36].map((y) => (
            <g key={y}>
              <ellipse cx="54" cy={y} rx="3" ry="5" fill="#f2d48a" />
              <ellipse cx="66" cy={y} rx="3" ry="5" fill="#f2d48a" />
            </g>
          ))}
          <path d="M50 46 H70" stroke={INK} />
        </g>
      )
    case 'diyas':
      return (
        <g>
          {[24, 60, 96].map((x) => (
            <g key={x}>
              <path d={`M${x - 14} 44 Q${x} 60 ${x + 14} 44 Z`} fill="#c96a3b" stroke={INK} strokeWidth="1.5" />
              <path d={`M${x} 42 C${x - 4} 36 ${x} 30 ${x} 26 C${x + 4} 31 ${x + 5} 36 ${x} 42 Z`} fill={SAFFRON} />
            </g>
          ))}
        </g>
      )
    case 'wheel':
      return (
        <g stroke={INK} strokeWidth="2" fill="none">
          <circle cx="60" cy="32" r="24" fill="#f3e6cf" />
          <circle cx="60" cy="32" r="5" fill={GOLD} />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4
            return <path key={i} d={`M60 32 L${(60 + 24 * Math.cos(a)).toFixed(1)} ${(32 + 24 * Math.sin(a)).toFixed(1)}`} strokeWidth="1.5" />
          })}
        </g>
      )
    default:
      return (
        <g>
          <path d="M4 10 Q60 40 116 10" stroke="#5e8a4a" strokeWidth="1.5" fill="none" />
          {Array.from({ length: 9 }, (_, i) => {
            const x = 10 + i * 12.5
            const y = 10 + 30 * Math.sin((Math.PI * (x - 4)) / 112) * 0.66
            return <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r="5" fill={i % 2 ? '#f2a93b' : SAFFRON} />
          })}
        </g>
      )
  }
}

export function FestivalArt({ festivalId, className = '' }: { festivalId: string; className?: string }) {
  return (
    <svg className={`festival-art ${className}`.trim()} viewBox="0 0 120 62" role="presentation" aria-hidden="true" focusable="false">
      <Motif motif={motifFor(festivalId)} />
    </svg>
  )
}
