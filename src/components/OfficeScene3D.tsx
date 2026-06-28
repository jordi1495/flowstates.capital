// ============================================================================
// OfficeScene3D — Unique CSS 3D animated element per office location
// ============================================================================

interface Props {
  country: string;
  className?: string;
}

export default function OfficeScene3D({ country, className = '' }: Props) {
  const scene = officeScenes[country];
  if (!scene) return null;

  return (
    <div
      className={`relative w-full max-w-[100px] aspect-square mx-auto ${className}`}
      aria-hidden="true"
    >
      {scene}
    </div>
  );
}

// ─── Scene definitions ──────────────────────────────────────────────────────

const officeScenes: Record<string, JSX.Element> = {
  // ── Switzerland HQ: Rotating 3D cube with cross ──
  Switzerland: (
    <div className="w-full h-full flex items-center justify-center" style={{ perspective: '300px' }}>
      <div className="relative w-3/5 h-3/5 animate-ofc-ch-cube" style={{ transformStyle: 'preserve-3d' }}>
        {/* Front face */}
        <div className="absolute inset-0 border border-brand-blue/30 rounded-sm bg-brand-blue/5" />
        {/* Cross on face */}
        <svg viewBox="0 0 40 40" className="absolute inset-[15%] w-[70%] h-[70%]">
          <rect x="16" y="6" width="8" height="28" fill="#E8E1D6" opacity="0.3" />
          <rect x="6" y="16" width="28" height="8" fill="#E8E1D6" opacity="0.3" />
        </svg>
        {/* Glow */}
        <div className="absolute -inset-4 rounded-full bg-brand-blue/5 blur-md animate-ofc-ch-glow" />
      </div>
    </div>
  ),

  // ── Netherlands: Traditional Dutch windmill with rotating blades ──
  Netherlands: (
    <div className="w-full h-full flex items-center justify-center">
      <div className="relative w-4/5 h-4/5">
        <svg viewBox="0 0 80 80" className="w-full h-full">
          {/* Windmill body — trapezoid */}
          <polygon points="28,60 52,60 48,32 32,32" fill="none" stroke="#E8E1D6" strokeWidth="1.5" strokeOpacity="0.3" />
          {/* Roof — triangle */}
          <polygon points="26,32 54,32 40,18" fill="none" stroke="#E8E1D6" strokeWidth="1.2" strokeOpacity="0.25" />
          {/* Door */}
          <rect x="36" y="48" width="8" height="12" rx="2" fill="none" stroke="#E8E1D6" strokeWidth="0.8" strokeOpacity="0.2" />
          {/* Window */}
          <rect x="37" y="37" width="6" height="6" rx="1" fill="none" stroke="#B8C8D8" strokeWidth="0.7" strokeOpacity="0.2" />
          {/* Hub circle */}
          <circle cx="40" cy="32" r="3" fill="#E8E1D6" opacity="0.3" />
          {/* Rotating blades */}
          <g className="animate-ofc-nl-blades">
            {/* Blade frame — top */}
            <rect x="38" y="6" width="4" height="20" rx="1.5" fill="#B8C8D8" opacity="0.15" />
            {/* Blade frame — right */}
            <rect x="54" y="30" width="20" height="4" rx="1.5" fill="#B8C8D8" opacity="0.15" />
            {/* Blade frame — bottom */}
            <rect x="38" y="42" width="4" height="20" rx="1.5" fill="#B8C8D8" opacity="0.15" />
            {/* Blade frame — left */}
            <rect x="6" y="30" width="20" height="4" rx="1.5" fill="#B8C8D8" opacity="0.15" />
            {/* Blade lines */}
            <line x1="40" y1="6" x2="40" y2="26" stroke="#B8C8D8" strokeWidth="1" strokeOpacity="0.3" />
            <line x1="54" y1="32" x2="74" y2="32" stroke="#B8C8D8" strokeWidth="1" strokeOpacity="0.3" />
            <line x1="40" y1="42" x2="40" y2="62" stroke="#B8C8D8" strokeWidth="1" strokeOpacity="0.3" />
            <line x1="6" y1="32" x2="26" y2="32" stroke="#B8C8D8" strokeWidth="1" strokeOpacity="0.3" />
          </g>
        </svg>
      </div>
    </div>
  ),

  // ── Saudi Arabia: Crescent with glow ──
  'Saudi Arabia': (
    <div className="w-full h-full flex items-center justify-center">
      <div className="relative w-3/4 h-3/4 flex items-center justify-center">
        {/* Glow background */}
        <div className="absolute inset-[10%] rounded-full bg-brand-beige/5 blur-md animate-ofc-sa-glow" />
        <svg viewBox="0 0 60 60" className="w-4/5 h-4/5 animate-ofc-sa-float">
          {/* Outer circle */}
          <circle cx="32" cy="30" r="22" fill="none" stroke="#E8E1D6" strokeWidth="1.5" strokeOpacity="0.35" />
          {/* Inner crescent cut */}
          <circle cx="38" cy="26" r="17" fill="none" stroke="#B8C8D8" strokeWidth="1.5" strokeOpacity="0.2" />
          {/* Small star/dot */}
          <circle cx="28" cy="24" r="2" fill="#E8E1D6" opacity="0.4" className="animate-ofc-sa-star" />
        </svg>
      </div>
    </div>
  ),

  // ── United States: Golden Gate Bridge with moving cars ──
  'United States': (
    <div className="w-full h-full flex items-center justify-center">
      <div className="relative w-4/5 h-4/5">
        <svg viewBox="0 0 80 80" className="w-full h-full animate-ofc-us-bridge-float">
          {/* Background fog layer */}
          <rect x="0" y="0" width="80" height="80" fill="#B8C8D8" opacity="0.04" className="animate-ofc-us-fog" rx="4" />
          {/* Left tower */}
          <rect x="18" y="18" width="4" height="48" fill="none" stroke="#C75B39" strokeWidth="1.8" strokeOpacity="0.35" />
          {/* Left tower top */}
          <polygon points="16,18 24,18 22,14 18,14" fill="none" stroke="#C75B39" strokeWidth="1" strokeOpacity="0.3" />
          {/* Right tower */}
          <rect x="58" y="18" width="4" height="48" fill="none" stroke="#C75B39" strokeWidth="1.8" strokeOpacity="0.35" />
          {/* Right tower top */}
          <polygon points="56,18 64,18 62,14 58,14" fill="none" stroke="#C75B39" strokeWidth="1" strokeOpacity="0.3" />
          {/* Suspension cables — left span */}
          <path d="M20,22 Q40,38 60,22" fill="none" stroke="#E8E1D6" strokeWidth="0.8" strokeOpacity="0.2" className="animate-ofc-us-cable" />
          {/* Suspension cables — right span */}
          <path d="M20,26 Q40,42 60,26" fill="none" stroke="#E8E1D6" strokeWidth="0.8" strokeOpacity="0.15" className="animate-ofc-us-cable" style={{ animationDelay: '1.5s' }} />
          {/* Vertical suspender cables */}
          <line x1="30" y1="28" x2="30" y2="55" stroke="#E8E1D6" strokeWidth="0.4" strokeOpacity="0.15" />
          <line x1="40" y1="32" x2="40" y2="55" stroke="#E8E1D6" strokeWidth="0.4" strokeOpacity="0.15" />
          <line x1="50" y1="28" x2="50" y2="55" stroke="#E8E1D6" strokeWidth="0.4" strokeOpacity="0.15" />
          {/* Road deck */}
          <line x1="8" y1="55" x2="72" y2="55" stroke="#E8E1D6" strokeWidth="2" strokeOpacity="0.25" />
          {/* Road deck secondary line */}
          <line x1="8" y1="57" x2="72" y2="57" stroke="#B8C8D8" strokeWidth="0.8" strokeOpacity="0.15" />
          {/* Water below */}
          <path d="M8,60 Q16,58 24,60 Q32,62 40,60 Q48,58 56,60 Q64,62 72,60" fill="none" stroke="#B8C8D8" strokeWidth="0.8" strokeOpacity="0.12" className="animate-ofc-us-water" />
          {/* Moving car — travels left to right */}
          <circle r="1.5" fill="#E8E1D6" opacity="0.6" className="animate-ofc-us-car" />
        </svg>
      </div>
    </div>
  ),

  // ── Luxembourg: Traditional castle with waving flag ──
  Luxembourg: (
    <div className="w-full h-full flex items-center justify-center">
      <div className="relative w-4/5 h-4/5">
        <svg viewBox="0 0 80 80" className="w-full h-full animate-ofc-lu-float">
          {/* Ground */}
          <line x1="12" y1="64" x2="68" y2="64" stroke="#E8E1D6" strokeWidth="0.8" strokeOpacity="0.15" />
          {/* Main castle body */}
          <rect x="24" y="38" width="32" height="26" fill="none" stroke="#E8E1D6" strokeWidth="1.2" strokeOpacity="0.25" />
          {/* Battlements / crenellations on main body */}
          <rect x="24" y="36" width="6" height="4" fill="none" stroke="#E8E1D6" strokeWidth="0.8" strokeOpacity="0.2" />
          <rect x="32" y="36" width="6" height="4" fill="none" stroke="#E8E1D6" strokeWidth="0.8" strokeOpacity="0.2" />
          <rect x="40" y="36" width="6" height="4" fill="none" stroke="#E8E1D6" strokeWidth="0.8" strokeOpacity="0.2" />
          <rect x="48" y="36" width="6" height="4" fill="none" stroke="#E8E1D6" strokeWidth="0.8" strokeOpacity="0.2" />
          {/* Left tower */}
          <rect x="16" y="32" width="10" height="32" fill="none" stroke="#E8E1D6" strokeWidth="1.2" strokeOpacity="0.25" />
          {/* Left tower pointed roof */}
          <polygon points="14,32 28,32 21,20" fill="none" stroke="#E8E1D6" strokeWidth="1" strokeOpacity="0.2" />
          {/* Right tower */}
          <rect x="54" y="32" width="10" height="32" fill="none" stroke="#E8E1D6" strokeWidth="1.2" strokeOpacity="0.25" />
          {/* Right tower pointed roof */}
          <polygon points="52,32 66,32 59,20" fill="none" stroke="#E8E1D6" strokeWidth="1" strokeOpacity="0.2" />
          {/* Center tall tower / keep */}
          <rect x="34" y="28" width="12" height="36" fill="none" stroke="#E8E1D6" strokeWidth="1.2" strokeOpacity="0.25" />
          {/* Center tower pointed roof */}
          <polygon points="32,28 48,28 40,14" fill="none" stroke="#E8E1D6" strokeWidth="1" strokeOpacity="0.2" />
          {/* Gate / door */}
          <path d="M36,64 L36,54 Q40,48 44,54 L44,64" fill="none" stroke="#B8C8D8" strokeWidth="0.8" strokeOpacity="0.2" />
          {/* Windows */}
          <rect x="19" y="40" width="4" height="5" rx="1" fill="none" stroke="#B8C8D8" strokeWidth="0.6" strokeOpacity="0.15" />
          <rect x="57" y="40" width="4" height="5" rx="1" fill="none" stroke="#B8C8D8" strokeWidth="0.6" strokeOpacity="0.15" />
          {/* Flag pole on center tower */}
          <line x1="40" y1="14" x2="40" y2="6" stroke="#E8E1D6" strokeWidth="0.8" strokeOpacity="0.3" />
          {/* Waving flag */}
          <g className="animate-ofc-lu-flag">
            <polygon points="41,6 52,8 41,11" fill="#B8C8D8" opacity="0.3" />
          </g>
          {/* Small accent clouds */}
          <circle cx="12" cy="10" r="3" fill="#E8E1D6" opacity="0.06" className="animate-ofc-lu-cloud" />
          <circle cx="68" cy="14" r="2.5" fill="#E8E1D6" opacity="0.05" className="animate-ofc-lu-cloud" style={{ animationDelay: '2s' }} />
        </svg>
      </div>
    </div>
  ),
};