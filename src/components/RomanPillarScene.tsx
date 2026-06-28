// ───── Expressive dark-green SVG scenes for the Roman Pillars ─────
// Each scene visualises a pillar theme in a bold brand-green palette.
export default function RomanPillarScene({ index }: { index: number }) {
  const g = '#162A22'; // brand-green
  const scenes = [
    // ── PILLAR I: Capital Allocation ──
    <svg key="fin" viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="finGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={g} stopOpacity="0.25" />
          <stop offset="100%" stopColor={g} stopOpacity="0.05" />
        </linearGradient>
      </defs>
      {/* Central column — coin stack */}
      <rect x="42" y="15" width="16" height="70" rx="3" fill="url(#finGrad)" stroke={g} strokeWidth="0.8" strokeOpacity="0.35" />
      {/* Coin grooves */}
      <line x1="44" y1="22" x2="56" y2="22" stroke={g} strokeWidth="0.5" strokeOpacity="0.3" />
      <line x1="44" y1="32" x2="56" y2="32" stroke={g} strokeWidth="0.5" strokeOpacity="0.3" />
      <line x1="44" y1="42" x2="56" y2="42" stroke={g} strokeWidth="0.5" strokeOpacity="0.3" />
      <line x1="44" y1="52" x2="56" y2="52" stroke={g} strokeWidth="0.5" strokeOpacity="0.3" />
      <line x1="44" y1="62" x2="56" y2="62" stroke={g} strokeWidth="0.5" strokeOpacity="0.3" />
      <line x1="44" y1="72" x2="56" y2="72" stroke={g} strokeWidth="0.5" strokeOpacity="0.3" />
      {/* Laurel leaves around top */}
      <path d="M36 14 Q 32 8 38 4 Q 42 8 36 14" fill={g} fillOpacity="0.2" stroke={g} strokeWidth="0.4" strokeOpacity="0.4" />
      <path d="M64 14 Q 68 8 62 4 Q 58 8 64 14" fill={g} fillOpacity="0.2" stroke={g} strokeWidth="0.4" strokeOpacity="0.4" />
      {/* Frame */}
      <rect x="2" y="2" width="96" height="96" rx="8" fill="none" stroke={g} strokeWidth="0.5" strokeOpacity="0.12" />
    </svg>,
    // ── PILLAR II: Global Network ──
    <svg key="net" viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
      <defs>
        <radialGradient id="netGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={g} stopOpacity="0.15" />
          <stop offset="100%" stopColor={g} stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Globe cross-lines */}
      <ellipse cx="50" cy="50" rx="30" ry="12" fill="none" stroke={g} strokeWidth="0.7" strokeOpacity="0.3" />
      <ellipse cx="50" cy="50" rx="12" ry="30" fill="none" stroke={g} strokeWidth="0.7" strokeOpacity="0.3" />
      <ellipse cx="50" cy="50" rx="30" ry="30" fill="none" stroke={g} strokeWidth="0.5" strokeOpacity="0.15" />
      <circle cx="50" cy="50" r="30" fill="url(#netGlow)" />
      {/* Connection nodes */}
      {[[18,18],[82,18],[18,82],[82,82],[50,10],[50,90],[10,50],[90,50]].map(([x,y],i) => (
        <circle key={i} cx={x} cy={y} r="2.5" fill={g} fillOpacity="0.25" stroke={g} strokeWidth="0.3" strokeOpacity="0.4" />
      ))}
      {/* Connection lines */}
      {[[18,18,82,82],[18,82,82,18],[50,10,50,90],[10,50,90,50]].map(([x1,y1,x2,y2],i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={g} strokeWidth="0.4" strokeOpacity="0.12" />
      ))}
      {/* SPQR seal */}
      <rect x="44" y="42" width="12" height="16" rx="2" fill={g} fillOpacity="0.08" stroke={g} strokeWidth="0.5" strokeOpacity="0.3" />
      <text x="50" y="53" textAnchor="middle" dominantBaseline="middle" fontSize="2.8" fontFamily="serif" fontWeight="bold" fill={g} fillOpacity="0.35">SPQR</text>
      {/* Frame */}
      <rect x="2" y="2" width="96" height="96" rx="8" fill="none" stroke={g} strokeWidth="0.5" strokeOpacity="0.12" />
    </svg>,
    // ── PILLAR III: Legal & Compliance ──
    <svg key="legal" viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="legalGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={g} stopOpacity="0.12" />
          <stop offset="100%" stopColor={g} stopOpacity="0.03" />
        </linearGradient>
      </defs>
      {/* Law tablet */}
      <rect x="25" y="74" width="50" height="10" rx="2" fill={g} fillOpacity="0.08" />
      <rect x="28" y="18" width="44" height="56" rx="4" fill="url(#legalGrad)" stroke={g} strokeWidth="0.7" strokeOpacity="0.25" />
      {/* Engraved text lines */}
      {[0,1,2,3,4,5].map(i => (
        <line key={i} x1={34} y1={27+i*8} x2={66-i*2} y2={27+i*8} stroke={g} strokeWidth="0.5" strokeOpacity="0.2" />
      ))}
      {/* Scales of justice icon */}
      <path d="M50 8 L45 16 L55 16 Z" fill={g} fillOpacity="0.15" stroke={g} strokeWidth="0.5" strokeOpacity="0.35" />
      <line x1="50" y1="16" x2="50" y2="22" stroke={g} strokeWidth="0.5" strokeOpacity="0.3" />
      <path d="M36 22 Q 40 28 44 22" fill="none" stroke={g} strokeWidth="0.6" strokeOpacity="0.25" />
      <path d="M56 22 Q 60 28 64 22" fill="none" stroke={g} strokeWidth="0.6" strokeOpacity="0.25" />
      {/* Frame */}
      <rect x="2" y="2" width="96" height="96" rx="8" fill="none" stroke={g} strokeWidth="0.5" strokeOpacity="0.12" />
    </svg>,
    // ── PILLAR IV: Business Development ──
    <svg key="bd" viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="bdGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={g} stopOpacity="0.2" />
          <stop offset="100%" stopColor={g} stopOpacity="0.04" />
        </linearGradient>
      </defs>
      {/* Three growing pillars / bar charts */}
      <rect x="12" y="42" width="18" height="38" rx="2" fill="url(#bdGrad)" stroke={g} strokeWidth="0.5" strokeOpacity="0.25" />
      <rect x="41" y="22" width="18" height="58" rx="2" fill="url(#bdGrad)" stroke={g} strokeWidth="0.5" strokeOpacity="0.25" />
      <rect x="70" y="32" width="18" height="48" rx="2" fill="url(#bdGrad)" stroke={g} strokeWidth="0.5" strokeOpacity="0.25" />
      {/* Growth arrows */}
      <path d="M14 38 L21 38 L21 34 L14 34 Z" fill={g} fillOpacity="0.2" />
      <path d="M43 18 L50 18 L50 14 L43 14 Z" fill={g} fillOpacity="0.25" />
      <path d="M72 28 L79 28 L79 24 L72 24 Z" fill={g} fillOpacity="0.2" />
      {/* Trend line */}
      <polyline points="21,72 50,52 79,58" fill="none" stroke={g} strokeWidth="0.8" strokeOpacity="0.15" />
      {/* Frame */}
      <rect x="2" y="2" width="96" height="96" rx="8" fill="none" stroke={g} strokeWidth="0.5" strokeOpacity="0.12" />
    </svg>,
    // ── PILLAR V: Strategic Advisory ──
    <svg key="strat" viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
      <defs>
        <radialGradient id="stratGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={g} stopOpacity="0.12" />
          <stop offset="100%" stopColor={g} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="stratLine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={g} stopOpacity="0.3" />
          <stop offset="50%" stopColor={g} stopOpacity="0.08" />
          <stop offset="100%" stopColor={g} stopOpacity="0.3" />
        </linearGradient>
      </defs>
      {/* Central axis — the vision line */}
      <rect x="48" y="10" width="4" height="76" rx="2" fill="url(#stratLine)" />
      {/* Strategic nodes */}
      <circle cx="50" cy="22" r="6" fill={g} fillOpacity="0.08" stroke={g} strokeWidth="0.6" strokeOpacity="0.3" />
      <circle cx="50" cy="22" r="2" fill={g} fillOpacity="0.2" />
      <circle cx="50" cy="42" r="5" fill={g} fillOpacity="0.06" stroke={g} strokeWidth="0.5" strokeOpacity="0.2" />
      <circle cx="50" cy="42" r="1.5" fill={g} fillOpacity="0.15" />
      <circle cx="50" cy="62" r="4" fill={g} fillOpacity="0.05" stroke={g} strokeWidth="0.4" strokeOpacity="0.15" />
      <circle cx="50" cy="62" r="1" fill={g} fillOpacity="0.12" />
      {/* Outer strategy rings */}
      <circle cx="50" cy="65" r="14" fill="url(#stratGlow)" stroke={g} strokeWidth="0.4" strokeOpacity="0.1" />
      <circle cx="50" cy="65" r="10" fill="none" stroke={g} strokeWidth="0.3" strokeOpacity="0.08" />
      {/* Frame */}
      <rect x="2" y="2" width="96" height="96" rx="8" fill="none" stroke={g} strokeWidth="0.5" strokeOpacity="0.12" />
    </svg>,
  ];
  return scenes[index] || scenes[0];
}
