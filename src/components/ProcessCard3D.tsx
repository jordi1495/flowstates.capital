import { useRef, useState, useCallback, useEffect, memo } from 'react';

// ═══════════════════════════════════════════════════════════════════════════
// ProcessCard3D — Interactive 3D card for the "How We Invest" section
//
// Features:
//   - 3D perspective tilt that follows the mouse
//   - Floating geometric particles within the card
//   - Mouse-driven edge glow / light sweep
//   - Single prominent step number
//   - Subtle hover lift + shadow
// ═══════════════════════════════════════════════════════════════════════════

interface ProcessCard3DProps {
  num: string;
  title: string;
  desc: string;
  index: number;
}

// ── Particle config per card (seeded by index for variety) ──
const PARTICLE_COUNT = 8;

function seedParticles(index: number) {
  const particles: {
    x: number;
    y: number;
    size: number;
    speed: number;
    phase: number;
    drift: number;
    shape: 'circle' | 'diamond' | 'square';
  }[] = [];

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const seed = index * 7 + i * 13;
    particles.push({
      x: 15 + ((seed * 3) % 70),
      y: 15 + ((seed * 5) % 70),
      size: 2 + (seed % 3),
      speed: 0.3 + ((seed * 0.7) % 0.8),
      phase: (seed * 0.4) % (Math.PI * 2),
      drift: ((seed * 1.3) % 1) - 0.5,
      shape: i % 3 === 0 ? 'diamond' : i % 3 === 1 ? 'circle' : 'square',
    });
  }
  return particles;
}

export default memo(function ProcessCard3D({ num, title, desc, index }: ProcessCard3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [glowPos, setGlowPos] = useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState(false);
  const [time, setTime] = useState(0);
  const particles = useRef(seedParticles(index));

  // ── Animation loop for particles ──
  useEffect(() => {
    if (!isHovered) return;
    let animId: number;
    const tick = () => {
      setTime(t => t + 0.016);
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [isHovered]);

  // ── Mouse handlers ──
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;

    // Tilt: max ±12° rotation
    const tiltX = ((y - cy) / cy) * -10;
    const tiltY = ((x - cx) / cx) * 10;

    setTilt({ rx: tiltX, ry: tiltY });
    setGlowPos({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100,
    });
  }, []);

  const handleMouseEnter = useCallback(() => setIsHovered(true), []);
  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
    setTilt({ rx: 0, ry: 0 });
    setGlowPos({ x: 50, y: 50 });
  }, []);

  // ── Glow colors shift per card ──
  const glowHue = index === 0 ? '184,200,216' : index === 1 ? '232,225,214' : index === 2 ? '184,200,216' : index === 3 ? '22,42,34' : '232,225,214';
  const glowOpacity = isHovered ? 0.12 : 0;

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group relative overflow-hidden rounded-2xl border border-brand-green/10 bg-white p-6 lg:p-7 transition-all duration-500 h-full"
      style={{
        transform: isHovered
          ? `perspective(800px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-4px) scale(1.02)`
          : 'perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0px) scale(1)',
        transformStyle: 'preserve-3d',
        boxShadow: isHovered
          ? `0 20px 60px -12px rgba(22,42,34,0.15), 0 0 0 1px rgba(${glowHue},0.08)`
          : '0 1px 3px rgba(22,42,34,0.04)',
        transition: 'transform 0.6s cubic-bezier(0.23, 1, 0.32, 1), box-shadow 0.6s ease, border-color 0.4s ease',
      }}
    >
      {/* ── Mouse-following light sweep ── */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-300 z-10"
        style={{
          opacity: glowOpacity,
          background: `radial-gradient(circle 180px at ${glowPos.x}% ${glowPos.y}%, rgba(${glowHue},0.18), transparent 70%)`,
        }}
      />

      {/* ── Floating geometric particles ── */}
      {particles.current.map((p, i) => {
        const t = time;
        const driftX = Math.sin(t * p.speed + p.phase) * 15 * p.drift;
        const driftY = Math.cos(t * p.speed * 0.7 + p.phase) * 12 * p.drift;
        const fadeIn = Math.min(1, t * 0.5);
        const alpha = 0.12 + Math.sin(t * p.speed + p.phase) * 0.05;
        const floatAlpha = isHovered ? alpha * fadeIn : 0;
        const transitionStyle = isHovered ? 'none' : 'opacity 0.6s ease-out';

        if (p.shape === 'diamond') {
          return (
            <div
              key={`p-${i}`}
              className="absolute pointer-events-none"
              style={{
                left: `${p.x + driftX}%`,
                top: `${p.y + driftY}%`,
                width: p.size * 1.8,
                height: p.size * 1.8,
                opacity: floatAlpha,
                transition: transitionStyle,
                transform: `rotate(${t * 30}deg)`,
                backgroundColor: `rgba(${index % 2 === 0 ? '22,42,34' : '184,200,216'},1)`,
                clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
              }}
            />
          );
        }

        return (
          <div
            key={`p-${i}`}
            className="absolute pointer-events-none"
            style={{
              left: `${p.x + driftX}%`,
              top: `${p.y + driftY}%`,
              width: p.size,
              height: p.size,
              opacity: floatAlpha,
              transition: transitionStyle,
              borderRadius: p.shape === 'circle' ? '50%' : '1px',
              backgroundColor: `rgba(${index % 2 === 0 ? '184,200,216' : '22,42,34'},1)`,
            }}
          />
        );
      })}

      {/* ── Content (in front of particles) ── */}
      <div className="relative z-20" style={{ transform: 'translateZ(1px)' }}>
        {/* Step number — central focal point */}
        <div
          className="relative mb-4"
          style={{
            transform: isHovered ? 'translateZ(8px)' : 'translateZ(0px)',
            transition: 'transform 0.5s cubic-bezier(0.23, 1, 0.32, 1)',
          }}
        >
          {/* Glow ring behind number */}
          <div
            className="absolute -inset-3 rounded-full opacity-0 transition-opacity duration-500"
            style={{
              opacity: isHovered ? 0.06 : 0,
              background: `radial-gradient(circle, rgba(${glowHue},1), transparent 70%)`,
            }}
          />

          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-brand-blue/15 text-brand-green font-heading font-bold text-sm relative">
            {num}
            {/* Subtle 3D highlight dot on the badge */}
            <div
              className="absolute w-2 h-2 rounded-full bg-white/40 top-1.5 left-2"
              style={{
                opacity: isHovered ? 1 : 0.3,
                transition: 'opacity 0.5s ease',
              }}
            />
          </div>
        </div>

        {/* Title */}
        <h3
          className="font-heading text-lg font-bold text-brand-green mb-2"
          style={{ transform: isHovered ? 'translateZ(4px)' : 'translateZ(0px)', transition: 'transform 0.5s cubic-bezier(0.23, 1, 0.32, 1)' }}
        >
          {title}
        </h3>

        {/* Description */}
        <p
          className="text-brand-black/60 text-sm leading-relaxed"
          style={{ transform: isHovered ? 'translateZ(2px)' : 'translateZ(0px)', transition: 'transform 0.5s cubic-bezier(0.23, 1, 0.32, 1)' }}
        >
          {desc}
        </p>
      </div>

      {/* ── Animated bottom edge glow ── */}
      <div
        className="absolute bottom-0 left-0 right-0 h-px transition-all duration-500 origin-left z-20"
        style={{
          background: `linear-gradient(90deg, transparent, rgba(${glowHue},${isHovered ? 0.5 : 0.15}), transparent)`,
          transform: isHovered ? 'scaleX(1)' : 'scaleX(0.6)',
          transition: 'transform 0.6s cubic-bezier(0.23, 1, 0.32, 1), background 0.4s ease',
        }}
      />
    </div>
  );
});