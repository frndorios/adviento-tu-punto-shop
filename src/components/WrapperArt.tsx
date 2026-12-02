import type { WrapperStyle } from '../types/advent'

interface WrapperArtProps {
  wrapper: WrapperStyle
  recipientName?: string
  accent?: string
  gold?: string
  className?: string
}

export function WrapperArt({
  wrapper,
  recipientName = '',
  accent = '#b3122e',
  gold = '#e6c27a',
  className = 'w-56 h-56',
}: WrapperArtProps) {
  if (wrapper === 'envelope') {
    return (
      <svg viewBox="0 0 280 220" className={className} role="img" aria-label="Sobre navideño">
        <defs>
          <linearGradient id="env-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fffaf0" />
            <stop offset="100%" stopColor="#efe1cc" />
          </linearGradient>
          <linearGradient id="env-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f5dfa4" />
            <stop offset="100%" stopColor={gold} />
          </linearGradient>
          <filter id="env-shadow" x="-15%" y="-15%" width="130%" height="140%">
            <feDropShadow dx="0" dy="12" stdDeviation="10" floodColor="#000000" floodOpacity="0.28" />
          </filter>
        </defs>
        <g filter="url(#env-shadow)">
          <rect x="20" y="28" width="240" height="164" rx="14" fill="url(#env-body)" stroke={gold} strokeWidth="2" />
          {/* Inner triangular flap lines */}
          <path d="M24 34 L140 122 L256 34" fill="#f7ebd8" stroke="#dfccb0" strokeWidth="2" />
          <path d="M24 188 L112 114" stroke="#e4d2b8" strokeWidth="1.5" />
          <path d="M256 188 L168 114" stroke="#e4d2b8" strokeWidth="1.5" />
          {/* Postage stamp 24 */}
          <rect x="206" y="42" width="38" height="44" rx="4" fill={accent} stroke="#fbf3e8" strokeWidth="2" strokeDasharray="3 2" />
          <text x="225" y="70" textAnchor="middle" fill="#fbf3e8" fontFamily="Fraunces, serif" fontWeight="700" fontSize="18">
            24
          </text>
          {/* Wax seal */}
          <circle cx="140" cy="120" r="24" fill={accent} />
          <circle cx="140" cy="120" r="18" fill="none" stroke="url(#env-gold)" strokeWidth="1.8" />
          <path
            d="M140 109 l2.6 6.2 6.6.7 -5 4.4 1.5 6.5 -5.7-3.4 -5.7 3.4 1.5-6.5 -5-4.4 6.6-.7z"
            fill="url(#env-gold)"
          />
          {recipientName && (
            <text
              x="140"
              y="174"
              textAnchor="middle"
              fill="#5a0d1a"
              fontFamily="Fraunces, serif"
              fontStyle="italic"
              fontSize="16"
            >
              {recipientName.slice(0, 18)}
            </text>
          )}
        </g>
      </svg>
    )
  }

  if (wrapper === 'door') {
    return (
      <svg viewBox="0 0 240 300" className={className} role="img" aria-label="Puerta navideña con corona">
        <defs>
          <linearGradient id="door-red" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accent} />
            <stop offset="100%" stopColor="#7a0c1f" />
          </linearGradient>
          <filter id="door-shadow" x="-15%" y="-10%" width="130%" height="130%">
            <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#000000" floodOpacity="0.34" />
          </filter>
        </defs>
        <g filter="url(#door-shadow)">
          {/* Cream arch frame */}
          <path d="M24 282 V112 A96 96 0 0 1 216 112 V282 Z" fill="#f7ead6" />
          {/* Door panels */}
          <path d="M36 282 V114 A84 84 0 0 1 204 114 V282 Z" fill="url(#door-red)" />
          {/* Center split */}
          <line x1="120" y1="30" x2="120" y2="282" stroke="#5a0a18" strokeWidth="2.5" opacity="0.55" />
          {/* Panel moldings */}
          <rect x="48" y="176" width="58" height="86" rx="4" fill="none" stroke="#5a0a18" strokeWidth="1.5" opacity="0.4" />
          <rect x="134" y="176" width="58" height="86" rx="4" fill="none" stroke="#5a0a18" strokeWidth="1.5" opacity="0.4" />
          {/* Pine wreath */}
          <circle cx="120" cy="126" r="34" fill="none" stroke="#1e6b43" strokeWidth="14" strokeDasharray="12 4" />
          <circle cx="120" cy="126" r="34" fill="none" stroke="#2c8a57" strokeWidth="7" strokeDasharray="7 8" />
          {/* Red berries & bow on wreath */}
          <circle cx="96" cy="108" r="3.5" fill="#e53935" />
          <circle cx="145" cy="112" r="3.5" fill="#e53935" />
          <circle cx="102" cy="148" r="3.5" fill="#e53935" />
          <circle cx="142" cy="144" r="3.5" fill="#e53935" />
          <path d="M120 158 l-12 10 l4-14 z M120 158 l12 10 l-4-14 z" fill="#d91a38" />
          <circle cx="120" cy="158" r="5" fill="#f3d68f" />
          {/* Golden door knobs */}
          <circle cx="108" cy="196" r="5.5" fill={gold} />
          <circle cx="132" cy="196" r="5.5" fill={gold} />
        </g>
      </svg>
    )
  }

  // Default: giftbox
  return (
    <svg viewBox="0 0 260 260" className={className} role="img" aria-label="Caja de regalo con lazo dorado">
      <defs>
        <linearGradient id="box-main" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={accent} />
          <stop offset="100%" stopColor="#7a0d21" />
        </linearGradient>
        <linearGradient id="box-lid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cf1a38" />
          <stop offset="100%" stopColor={accent} />
        </linearGradient>
        <linearGradient id="ribbon-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f9e3aa" />
          <stop offset="55%" stopColor={gold} />
          <stop offset="100%" stopColor="#c49a4c" />
        </linearGradient>
        <filter id="box-shadow" x="-15%" y="-15%" width="130%" height="140%">
          <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#000000" floodOpacity="0.32" />
        </filter>
      </defs>
      <g filter="url(#box-shadow)">
        {/* Bow loops */}
        <path
          d="M130 78 C108 42, 74 44, 78 68 C82 86, 110 86, 130 82 Z"
          fill="url(#ribbon-gold)"
        />
        <path
          d="M130 78 C152 42, 186 44, 182 68 C178 86, 150 86, 130 82 Z"
          fill="url(#ribbon-gold)"
        />
        {/* Box body */}
        <rect x="44" y="106" width="172" height="122" rx="12" fill="url(#box-main)" />
        {/* Box lid */}
        <rect x="34" y="78" width="192" height="36" rx="10" fill="url(#box-lid)" />
        {/* Shadow under lid */}
        <rect x="44" y="114" width="172" height="8" fill="#000000" opacity="0.18" />
        {/* Vertical gold ribbon */}
        <rect x="116" y="78" width="28" height="150" fill="url(#ribbon-gold)" />
        {/* Center knot */}
        <ellipse cx="130" cy="80" rx="14" ry="10" fill="#f7e0a3" stroke="#b98f43" strokeWidth="1.5" />
      </g>
    </svg>
  )
}
