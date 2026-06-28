interface Flag3DProps {
  country: string;
  className?: string;
  /** Render smaller variant for inactive states */
  compact?: boolean;
}

const flagSvgs: Record<string, JSX.Element> = {
  Netherlands: (
    <svg viewBox="0 0 60 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="60" height="13.33" fill="#AE1F28" />
      <rect y="13.33" width="60" height="13.34" fill="#fff" />
      <rect y="26.67" width="60" height="13.33" fill="#0046AE" />
      {/* Fold/shadow overlay for depth */}
      <linearGradient id="nl-shadow" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#000" stopOpacity="0.15" />
        <stop offset="40%" stopColor="#000" stopOpacity="0" />
        <stop offset="80%" stopColor="#000" stopOpacity="0" />
        <stop offset="100%" stopColor="#000" stopOpacity="0.2" />
      </linearGradient>
      <rect width="60" height="40" fill="url(#nl-shadow)" />
    </svg>
  ),
  Finland: (
    <svg viewBox="0 0 60 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="60" height="40" fill="#fff" />
      <rect x="16" width="4" height="40" fill="#003580" />
      <rect y="17" width="60" height="4" fill="#003580" />
      <linearGradient id="fi-shadow" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#000" stopOpacity="0.15" />
        <stop offset="40%" stopColor="#000" stopOpacity="0" />
        <stop offset="80%" stopColor="#000" stopOpacity="0" />
        <stop offset="100%" stopColor="#000" stopOpacity="0.2" />
      </linearGradient>
      <rect width="60" height="40" fill="url(#fi-shadow)" />
    </svg>
  ),
  Switzerland: (
    <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" fill="#FF0000" />
      <rect x="10" y="17" width="20" height="6" fill="#fff" />
      <rect x="17" y="10" width="6" height="20" fill="#fff" />
      <linearGradient id="ch-shadow" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#000" stopOpacity="0.15" />
        <stop offset="40%" stopColor="#000" stopOpacity="0" />
        <stop offset="80%" stopColor="#000" stopOpacity="0" />
        <stop offset="100%" stopColor="#000" stopOpacity="0.2" />
      </linearGradient>
      <rect width="40" height="40" fill="url(#ch-shadow)" />
    </svg>
  ),
  'Saudi Arabia': (
    <svg viewBox="0 0 60 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="60" height="40" fill="#006C35" />
      {/* Simplified takbir / sword motif */}
      <text
        x="30"
        y="23"
        textAnchor="middle"
        fill="#fff"
        fontSize="16"
        fontFamily="serif"
        fontWeight="bold"
      >
        الله أكبر
      </text>
      <line x1="12" y1="30" x2="22" y2="28" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="12" y1="30" x2="22" y2="32" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
      <linearGradient id="sa-shadow" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#000" stopOpacity="0.15" />
        <stop offset="40%" stopColor="#000" stopOpacity="0" />
        <stop offset="80%" stopColor="#000" stopOpacity="0" />
        <stop offset="100%" stopColor="#000" stopOpacity="0.2" />
      </linearGradient>
      <rect width="60" height="40" fill="url(#sa-shadow)" />
    </svg>
  ),
  USA: (
    <svg viewBox="0 0 60 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* 13 stripes */}
      {Array.from({ length: 13 }).map((_, i) => (
        <rect
          key={i}
          y={i * (40 / 13)}
          width="60"
          height={40 / 13}
          fill={i % 2 === 0 ? '#B22234' : '#fff'}
        />
      ))}
      {/* Canton (blue field) */}
      <rect width="24" height="18.46" fill="#3C3B6E" />
      {/* 50 stars — simplified grid: 9 rows, alternating 6 and 5 stars */}
      {Array.from({ length: 9 }).map((_, row) => {
        const cols = row % 2 === 0 ? 6 : 5;
        return Array.from({ length: cols }).map((_, col) => {
          const x = col * 4 + (row % 2 === 0 ? 2 : 4);
          const y = row * 2.05 + 1;
          return (
            <circle key={`${row}-${col}`} cx={x} cy={y} r="0.7" fill="#fff" />
          );
        });
      })}
      <linearGradient id="us-shadow" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#000" stopOpacity="0.15" />
        <stop offset="40%" stopColor="#000" stopOpacity="0" />
        <stop offset="80%" stopColor="#000" stopOpacity="0" />
        <stop offset="100%" stopColor="#000" stopOpacity="0.2" />
      </linearGradient>
      <rect width="60" height="40" fill="url(#us-shadow)" />
    </svg>
  ),
  Luxembourg: (
    <svg viewBox="0 0 60 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="60" height="13.33" fill="#EF3340" />
      <rect y="13.33" width="60" height="13.34" fill="#fff" />
      <rect y="26.67" width="60" height="13.33" fill="#00A3E0" />
      <linearGradient id="lu-shadow" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#000" stopOpacity="0.15" />
        <stop offset="40%" stopColor="#000" stopOpacity="0" />
        <stop offset="80%" stopColor="#000" stopOpacity="0" />
        <stop offset="100%" stopColor="#000" stopOpacity="0.2" />
      </linearGradient>
      <rect width="60" height="40" fill="url(#lu-shadow)" />
    </svg>
  ),
};

export default function Flag3D({ country, className = '', compact = false }: Flag3DProps) {
  const flag = flagSvgs[country];

  if (!flag) return null;

  const size = compact ? 'w-6 h-4' : 'w-8 h-[22px]';

  return (
    <span
      className={`inline-flex items-center justify-center ${size} select-none ${className}`}
      role="img"
      aria-label={`Flag of ${country}`}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {flag}
    </span>
  );
}
