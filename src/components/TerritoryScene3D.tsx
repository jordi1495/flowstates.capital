// ============================================================================
// TerritoryScene3D — Unique CSS 3D animated scenes per portfolio territory
// ============================================================================

interface Props {
  territory: string;
  className?: string;
}

export default function TerritoryScene3D({ territory, className = '' }: Props) {
  const scene = territoryScenes[territory];
  if (!scene) return null;

  return (
    <div
      className={`relative w-full aspect-square max-w-[140px] mx-auto ${className}`}
      aria-hidden="true"
    >
      {scene}
    </div>
  );
}

// ─── Scene definitions ──────────────────────────────────────────────────────

const territoryScenes: Record<string, JSX.Element> = {
  // ── Netherlands: Interlocking rotating rings ──
  Netherlands: (
    <div className="scene-container w-full h-full flex items-center justify-center">
      <div className="relative w-4/5 h-4/5" style={{ perspective: '400px', transformStyle: 'preserve-3d' }}>
        {/* Ring 1 — horizontal */}
        <div
          className="absolute inset-0 rounded-full border-2 border-brand-blue/30 animate-nl-ring-1"
          style={{
            transformStyle: 'preserve-3d',
            transform: 'rotateX(70deg)',
          }}
        />
        {/* Ring 2 — vertical */}
        <div
          className="absolute inset-0 rounded-full border-2 border-brand-beige/30 animate-nl-ring-2"
          style={{
            transformStyle: 'preserve-3d',
            transform: 'rotateY(70deg)',
          }}
        />
        {/* Inner dot */}
        <div className="absolute inset-[30%] rounded-full bg-brand-blue/20 animate-nl-pulse" />
      </div>
    </div>
  ),

  // ── Finland: Aurora wave ──
  // ── Finland: Aurora wave ──
  Finland: (
    <div className="scene-container w-full h-full flex items-center justify-center">
      <svg viewBox="0 0 120 120" className="w-4/5 h-4/5" fill="none">
        <defs>
          <linearGradient id="aurora-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#B8C8D8" stopOpacity="0.5" />
            <stop offset="50%" stopColor="#E8E1D6" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#B8C8D8" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        {[0, 1, 2].map((i) => {
          const yOff = 60 + i * 10;
          return (
            <path
              key={i}
              d={`M10 ${yOff} Q40 ${30 + i * 15} 60 ${50 + i * 10} T110 ${40 + i * 15}`}
              stroke="url(#aurora-grad)"
              strokeWidth="2"
              strokeLinecap="round"
              className="animate-fi-wave"
              style={{
                animationDelay: `${i * 0.4}s`,
                opacity: 0.6 - i * 0.15,
                transformOrigin: 'center',
              }}
            />
          );
        })}
        {/* Floating particles */}
        {Array.from({ length: 8 }).map((_, j) => (
          <circle
            key={j}
            cx={20 + Math.random() * 80}
            cy={20 + Math.random() * 80}
            r={1.5}
            fill="#B8C8D8"
            className="animate-fi-particle"
            style={{ animationDelay: `${j * 0.7}s`, opacity: 0.3 }}
          />
        ))}
      </svg>
    </div>
  ),

  // ── Switzerland: Rotating mountain peaks ──
  Switzerland: (
    <div className="scene-container w-full h-full flex items-center justify-center">
      <div className="relative w-4/5 h-4/5" style={{ perspective: '400px', transformStyle: 'preserve-3d' }}>
        <svg viewBox="0 0 120 120" className="w-full h-full animate-ch-mountain" fill="none">
          {/* Mountain 1 */}
          <polygon
            points="10,90 40,25 70,90"
            stroke="#B8C8D8"
            strokeWidth="1.5"
            fill="rgba(184,200,216,0.08)"
            className="animate-ch-peak"
            style={{ animationDelay: '0s' }}
          />
          {/* Mountain 2 */}
          <polygon
            points="35,90 60,35 85,90"
            stroke="#E8E1D6"
            strokeWidth="1.5"
            fill="rgba(232,225,214,0.08)"
            className="animate-ch-peak"
            style={{ animationDelay: '0.3s' }}
          />
          {/* Mountain 3 */}
          <polygon
            points="55,90 80,20 105,90"
            stroke="#B8C8D8"
            strokeWidth="1.5"
            fill="rgba(184,200,216,0.06)"
            className="animate-ch-peak"
            style={{ animationDelay: '0.6s' }}
          />
          {/* Cross */}
          <g className="animate-ch-cross">
            <line x1="58" y1="42" x2="62" y2="42" stroke="#E8E1D6" strokeWidth="2" strokeLinecap="round" />
            <line x1="60" y1="40" x2="60" y2="44" stroke="#E8E1D6" strokeWidth="2" strokeLinecap="round" />
          </g>
        </svg>
      </div>
    </div>
  ),

  // ── Saudi Arabia: Radiant sphere ──
  'Saudi Arabia': (
    <div className="scene-container w-full h-full flex items-center justify-center">
      <div className="relative w-4/5 h-4/5 flex items-center justify-center" style={{ perspective: '400px', transformStyle: 'preserve-3d' }}>
        {/* Outer glow */}
        <div className="absolute inset-[5%] rounded-full animate-sa-glow" />
        {/* Main orb */}
        <div
          className="absolute inset-[15%] rounded-full bg-gradient-to-br from-brand-beige/20 to-brand-blue/10 border border-brand-beige/20 animate-sa-orb"
          style={{ transformStyle: 'preserve-3d' }}
        />
        {/* Crescent shape */}
        <svg viewBox="0 0 80 80" className="absolute inset-[12%] w-[95%] h-[95%] animate-sa-crescent">
          <circle cx="44" cy="40" r="22" fill="none" stroke="#E8E1D6" strokeWidth="1.5" strokeOpacity="0.4" />
          <circle cx="50" cy="36" r="18" fill="none" stroke="#B8C8D8" strokeWidth="1.5" strokeOpacity="0.25" />
        </svg>
        {/* Ray particles */}
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-[2px] h-[6px] rounded-full bg-brand-beige/20 animate-sa-ray"
            style={{
              top: '42%',
              left: '50%',
              transformOrigin: 'center 0px',
              transform: `rotate(${i * 60}deg)`,
              animationDelay: `${i * 0.8}s`,
            }}
          />
        ))}
      </div>
    </div>
  ),

  // ── Luxembourg: Orbital duet ──
  Luxembourg: (
    <div className="scene-container w-full h-full flex items-center justify-center">
      <div className="relative w-4/5 h-4/5" style={{ perspective: '500px', transformStyle: 'preserve-3d' }}>
        {/* Center */}
        <div className="absolute inset-[38%] rounded-full bg-brand-blue/15 animate-lu-center" />
        {/* Orbit 1 */}
        <div
          className="absolute inset-[5%] rounded-full border border-brand-beige/15 animate-lu-orbit-1"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-brand-beige/40 animate-lu-dot-1" />
        </div>
        {/* Orbit 2 */}
        <div
          className="absolute inset-[12%] rounded-full border border-brand-blue/15 animate-lu-orbit-2"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <div className="absolute top-1/2 right-0 translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-brand-blue/35 animate-lu-dot-2" />
        </div>
      </div>
    </div>
  ),

  // ── USA: Starburst ──
  USA: (
    <div className="scene-container w-full h-full flex items-center justify-center">
      <div className="relative w-4/5 h-4/5 flex items-center justify-center" style={{ perspective: '400px', transformStyle: 'preserve-3d' }}>
        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full animate-us-star">
          {/* 8-point star */}
          {Array.from({ length: 8 }).map((_, i) => {
            const angle = (i * 45 - 22.5) * (Math.PI / 180);
            const x1 = 50 + Math.cos(angle) * 12;
            const y1 = 50 + Math.sin(angle) * 12;
            const x2 = 50 + Math.cos(angle) * 38;
            const y2 = 50 + Math.sin(angle) * 38;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#B8C8D8"
                strokeWidth="1.5"
                strokeOpacity={0.25 + Math.random() * 0.2}
                className="animate-us-ray"
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            );
          })}
        </svg>
        {/* Center diamond */}
        <div
          className="absolute inset-[32%] animate-us-diamond"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <div className="w-full h-full rounded-sm border border-brand-beige/30 bg-brand-beige/5 rotate-45" />
        </div>
      </div>
    </div>
  ),
};