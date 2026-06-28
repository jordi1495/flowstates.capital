import { useCallback, useState, useEffect, useRef } from 'react';
import PageMeta from '../components/PageMeta';
import SectionWrapper from '../components/SectionWrapper';
import ScrollReveal from '../components/ScrollReveal';
import StrategyGyroscopeCanvas from '../components/StrategyGyroscopeCanvas';
import ProcessCard3D from '../components/ProcessCard3D';

/* ─────────────────────────────────────────────
   CELESTIAL STRATEGY CANVAS — solar system animation
   ───────────────────────────────────────────── */
function CelestialStrategyCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0;
    const resize = () => {
      const p = canvas.parentElement;
      if (!p) return;
      w = p.offsetWidth;
      h = p.offsetHeight;
      canvas.width = w * 2;
      canvas.height = h * 2;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement!);

    // 5 planets — different orbits, sizes, speeds, colors
    const planets = [
      { dist: 0.12, size: 3, speed: 0.008, phase: 0, hue: 200, label: 'People', alpha: 0.6 },
      { dist: 0.20, size: 4, speed: 0.006, phase: 1.2, hue: 158, label: 'Capital', alpha: 0.65 },
      { dist: 0.30, size: 5, speed: 0.004, phase: 2.5, hue: 40, label: 'Strategy', alpha: 0.7 },
      { dist: 0.40, size: 3.5, speed: 0.005, phase: 0.8, hue: 170, label: 'Timing', alpha: 0.55 },
      { dist: 0.48, size: 4.5, speed: 0.003, phase: 3.1, hue: 210, label: 'Network', alpha: 0.6 },
    ];

    // Ambient particles (80+)
    const particles: { x: number; y: number; vx: number; vy: number; size: number; alpha: number; phase: number }[] = [];
    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: 1 + Math.random() * 2.5,
        alpha: 0.03 + Math.random() * 0.08,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Shooting stars
    const shootingStars: { progress: number; speed: number; x: number; y: number; angle: number; length: number; alpha: number }[] = [];
    for (let i = 0; i < 4; i++) {
      shootingStars.push({
        progress: Math.random(),
        speed: 0.002 + Math.random() * 0.004,
        x: 0, y: 0, angle: -0.6 + Math.random() * 0.3, length: 60 + Math.random() * 80,
        alpha: 0.04 + Math.random() * 0.06,
      });
    }

    // Solar flare bursts
    const flares: { progress: number; angle: number; speed: number; length: number; alpha: number }[] = [];
    for (let i = 0; i < 6; i++) {
      flares.push({
        progress: Math.random(),
        angle: (i / 6) * Math.PI * 2,
        speed: 0.003 + Math.random() * 0.005,
        length: 0.08 + Math.random() * 0.1,
        alpha: 0.06 + Math.random() * 0.06,
      });
    }

    let t = 0;
    let animId: number;

    const draw = () => {
      t += 0.012;
      const w2 = canvas.width / 2;
      const h2 = canvas.height / 2;

      ctx!.clearRect(0, 0, canvas.width, canvas.height);

      // Deep ambient glow
      const bgGlow = ctx!.createRadialGradient(w2, h2, 0, w2, h2, w2 * 0.9);
      bgGlow.addColorStop(0, 'rgba(184,200,216,0.04)');
      bgGlow.addColorStop(0.3, 'rgba(22,42,34,0.02)');
      bgGlow.addColorStop(0.7, 'rgba(22,42,34,0.015)');
      bgGlow.addColorStop(1, 'transparent');
      ctx!.fillStyle = bgGlow;
      ctx!.fillRect(0, 0, canvas.width, canvas.height);

      // 🌟 LAYER 1: Orbital rings
      for (const planet of planets) {
        const orbitR = planet.dist * w2;
        const ringPulse = Math.sin(t * 0.2 + planet.phase) * 0.03 + 1;
        const alpha = 0.04 + Math.sin(t * 0.15 + planet.phase) * 0.02;

        ctx!.beginPath();
        ctx!.ellipse(w2, h2, orbitR * ringPulse, orbitR * 0.35 * ringPulse, 0, 0, Math.PI * 2);
        ctx!.strokeStyle = `hsla(${planet.hue}, 22%, 65%, ${alpha})`;
        ctx!.lineWidth = 0.4;
        ctx!.setLineDash([2, 6]);
        ctx!.lineDashOffset = -t * 8;
        ctx!.stroke();
        ctx!.setLineDash([]);

        // Thicker inner ring
        ctx!.beginPath();
        ctx!.ellipse(w2, h2, orbitR * 0.98 * ringPulse, orbitR * 0.34 * ringPulse, 0, 0, Math.PI * 2);
        ctx!.strokeStyle = `hsla(${planet.hue}, 18%, 55%, ${alpha * 0.5})`;
        ctx!.lineWidth = 0.2;
        ctx!.stroke();
      }

      // 🌟 LAYER 2: Central sun — multi-layer pulsing
      const corePulse = Math.sin(t * 0.5) * 0.12 + 0.88;
      const coreR = w2 * 0.06 * corePulse;

      // Outermost glow
      const outerGlow = ctx!.createRadialGradient(w2, h2, 0, w2, h2, coreR * 5);
      outerGlow.addColorStop(0, `hsla(40, 20%, 85%, ${0.08 * corePulse})`);
      outerGlow.addColorStop(0.3, `hsla(158, 25%, 45%, ${0.04 * corePulse})`);
      outerGlow.addColorStop(1, 'transparent');
      ctx!.fillStyle = outerGlow;
      ctx!.beginPath();
      ctx!.arc(w2, h2, coreR * 5, 0, Math.PI * 2);
      ctx!.fill();

      // Inner glow
      const innerGlow = ctx!.createRadialGradient(w2, h2, 0, w2, h2, coreR * 2);
      innerGlow.addColorStop(0, `hsla(40, 20%, 88%, ${0.2 * corePulse})`);
      innerGlow.addColorStop(0.5, `hsla(158, 25%, 50%, ${0.1 * corePulse})`);
      innerGlow.addColorStop(1, 'transparent');
      ctx!.fillStyle = innerGlow;
      ctx!.beginPath();
      ctx!.arc(w2, h2, coreR * 2, 0, Math.PI * 2);
      ctx!.fill();

      // Core
      ctx!.beginPath();
      ctx!.arc(w2, h2, coreR, 0, Math.PI * 2);
      const coreGrad = ctx!.createRadialGradient(w2 - coreR * 0.3, h2 - coreR * 0.3, 0, w2, h2, coreR);
      coreGrad.addColorStop(0, 'hsla(40, 18%, 90%, 0.5)');
      coreGrad.addColorStop(0.3, 'hsla(40, 15%, 82%, 0.35)');
      coreGrad.addColorStop(1, 'hsla(158, 25%, 45%, 0.2)');
      ctx!.fillStyle = coreGrad;
      ctx!.fill();

      // White hot center
      ctx!.beginPath();
      ctx!.arc(w2, h2, coreR * 0.3, 0, Math.PI * 2);
      ctx!.fillStyle = `hsla(40, 10%, 95%, ${0.5 + corePulse * 0.2})`;
      ctx!.fill();

      // 🌟 LAYER 3: Solar flares — erupting from the sun
      for (const flare of flares) {
        flare.progress += flare.speed;
        if (flare.progress > 1) flare.progress = 0;
        const angle = flare.angle + t * 0.1;
        const dist = flare.progress * flare.length * w2;
        const fx = w2 + Math.cos(angle) * dist;
        const fy = h2 + Math.sin(angle) * dist;
        const width = (1 - flare.progress) * coreR * 0.5;
        const alpha = flare.alpha * (1 - flare.progress) * corePulse;

        ctx!.beginPath();
        ctx!.moveTo(w2 + Math.cos(angle) * coreR, h2 + Math.sin(angle) * coreR);
        ctx!.lineTo(fx + Math.cos(angle + Math.PI / 2) * width, fy + Math.sin(angle + Math.PI / 2) * width);
        ctx!.lineTo(fx + Math.cos(angle - Math.PI / 2) * width, fy + Math.sin(angle - Math.PI / 2) * width);
        ctx!.closePath();
        ctx!.fillStyle = `hsla(40, 15%, 80%, ${alpha})`;
        ctx!.fill();
      }

      // 🌟 LAYER 4: Energy connection beams between planets
      for (let i = 0; i < planets.length; i++) {
        for (let j = i + 1; j < planets.length; j++) {
          const pA = planets[i], pB = planets[j];
          const angleA = t * pA.speed + pA.phase;
          const angleB = t * pB.speed + pB.phase;
          const ax = w2 + Math.cos(angleA) * pA.dist * w2;
          const ay = h2 + Math.sin(angleA) * pA.dist * w2 * 0.35;
          const bx = w2 + Math.cos(angleB) * pB.dist * w2;
          const by = h2 + Math.sin(angleB) * pB.dist * w2 * 0.35;
          const active = Math.sin(t * 0.3 + i + j) > -0.2;
          if (active) {
            const beamAlpha = 0.03 + Math.sin(t * 0.4 + i + j) * 0.02;
            const grad = ctx!.createLinearGradient(ax, ay, bx, by);
            grad.addColorStop(0, `hsla(${pA.hue}, 22%, 65%, ${beamAlpha})`);
            grad.addColorStop(0.5, `hsla(40, 15%, 80%, ${beamAlpha * 0.7})`);
            grad.addColorStop(1, `hsla(${pB.hue}, 22%, 65%, ${beamAlpha})`);
            ctx!.beginPath();
            ctx!.moveTo(ax, ay);
            ctx!.lineTo(bx, by);
            ctx!.strokeStyle = grad;
            ctx!.lineWidth = 0.5;
            ctx!.shadowColor = `hsla(40, 15%, 80%, ${beamAlpha * 0.3})`;
            ctx!.shadowBlur = 6;
            ctx!.stroke();
            ctx!.shadowBlur = 0;
          }
        }
      }

      // 🌟 LAYER 5: Planets with glowing trails
      for (const planet of planets) {
        const angle = t * planet.speed + planet.phase;
        const px = w2 + Math.cos(angle) * planet.dist * w2;
        const py = h2 + Math.sin(angle) * planet.dist * w2 * 0.35;
        const pulse = Math.sin(t * 0.5 + planet.phase) * 0.2 + 0.8;

        // Trail — draw fading arc behind planet
        const trailSteps = 30;
        for (let ti = 0; ti < trailSteps; ti++) {
          const progress = ti / trailSteps;
          const trailAngle = angle - progress * 0.08;
          const tx = w2 + Math.cos(trailAngle) * planet.dist * w2;
          const ty = h2 + Math.sin(trailAngle) * planet.dist * w2 * 0.35;
          const trailAlpha = (1 - progress) * planet.alpha * 0.08;
          const trailSize = planet.size * (1 - progress) * pulse;
          ctx!.beginPath();
          ctx!.arc(tx, ty, trailSize, 0, Math.PI * 2);
          ctx!.fillStyle = `hsla(${planet.hue}, 22%, 60%, ${trailAlpha})`;
          ctx!.fill();
        }

        // Planet glow
        const pg = ctx!.createRadialGradient(px, py, 0, px, py, planet.size * 4 * pulse);
        pg.addColorStop(0, `hsla(${planet.hue}, 25%, 65%, ${0.15 * pulse})`);
        pg.addColorStop(1, 'transparent');
        ctx!.fillStyle = pg;
        ctx!.beginPath();
        ctx!.arc(px, py, planet.size * 4 * pulse, 0, Math.PI * 2);
        ctx!.fill();

        // Planet body
        ctx!.shadowColor = `hsla(${planet.hue}, 22%, 60%, ${0.2 * pulse})`;
        ctx!.shadowBlur = 8;
        ctx!.beginPath();
        ctx!.arc(px, py, planet.size * pulse, 0, Math.PI * 2);
        ctx!.fillStyle = `hsla(${planet.hue}, 25%, ${planet.hue === 158 ? 45 : planet.hue === 40 ? 80 : 70}%, ${0.3 + pulse * 0.15})`;
        ctx!.fill();
        ctx!.shadowBlur = 0;

        // Planet core highlight
        ctx!.beginPath();
        ctx!.arc(px - planet.size * 0.3, py - planet.size * 0.3, planet.size * 0.35 * pulse, 0, Math.PI * 2);
        ctx!.fillStyle = `hsla(40, 10%, 90%, ${0.2 * pulse})`;
        ctx!.fill();
      }

      // 🌟 LAYER 6: Shooting stars
      for (const star of shootingStars) {
        star.progress += star.speed;
        if (star.progress > 1.2) {
          star.progress = -0.2;
          star.x = Math.random() * w2 + w2 * 0.25;
          star.y = Math.random() * h2 * 0.5;
        }
        const sx = (star.x || w2 * 0.5) + star.progress * Math.cos(star.angle) * star.length;
        const sy = (star.y || h2 * 0.3) + star.progress * Math.sin(star.angle) * star.length;
        const alpha = star.alpha * Math.max(0, 1 - Math.abs(star.progress - 0.5) * 2);

        ctx!.beginPath();
        const tailX = sx - Math.cos(star.angle) * 30;
        const tailY = sy - Math.sin(star.angle) * 30;
        ctx!.moveTo(tailX, tailY);
        ctx!.lineTo(sx, sy);
        ctx!.strokeStyle = `hsla(40, 15%, 85%, ${alpha})`;
        ctx!.lineWidth = 1.5;
        ctx!.shadowColor = `hsla(40, 15%, 85%, ${alpha * 0.5})`;
        ctx!.shadowBlur = 6;
        ctx!.stroke();
        ctx!.shadowBlur = 0;

        ctx!.beginPath();
        ctx!.arc(sx, sy, 1.5, 0, Math.PI * 2);
        ctx!.fillStyle = `hsla(40, 15%, 90%, ${alpha * 0.8})`;
        ctx!.fill();
      }

      // 🌟 LAYER 7: Ambient floating particles
      for (const p of particles) {
        p.x += p.vx + Math.sin(t * 0.15 + p.phase) * 0.4;
        p.y += p.vy + Math.cos(t * 0.12 + p.phase * 1.3) * 0.4;
        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20;
        if (p.y > h + 20) p.y = -20;

        const pulse = Math.sin(t * 0.2 + p.phase) * 0.35 + 0.65;
        const alpha = p.alpha * pulse;
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, p.size * pulse, 0, Math.PI * 2);
        ctx!.fillStyle = `hsla(200, 18%, 75%, ${alpha})`;
        ctx!.fill();
      }

      // Pulse ring — expanding wave at regular intervals
      for (let ri = 0; ri < 2; ri++) {
        const scale = (t * 0.06 + ri * Math.PI) % (Math.PI * 2);
        const pr = w2 * Math.max(0.01, 0.05 + Math.sin(scale) * 0.45);
        const pa = Math.sin(scale);
        if (pr > 0.5) {
          ctx!.beginPath();
          ctx!.arc(w2, h2, pr, 0, Math.PI * 2);
          ctx!.strokeStyle = `hsla(158, 22%, 45%, ${0.04 * Math.max(0, pa)})`;
          ctx!.lineWidth = 0.6;
          ctx!.stroke();
        }
      }

      animId = requestAnimationFrame(draw);
    };
    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
}

/* ─────────────────────────────────────────────
   Orb config
   ───────────────────────────────────────────── */
interface OrbConfig {
  id: number;
  label: string;
  sublabel: string;
  desc: string;
  x: number;
  y: number;
}

const orbs: OrbConfig[] = [
  { id: 1, label: 'Proven', sublabel: 'People',   desc: 'Entrepreneurs and operators with proven track records and aligned incentives.', x: 25, y: 20 },
  { id: 2, label: 'Optimal', sublabel: 'Capital',  desc: 'Optimal capital structures that balance risk, return, and flexibility.',          x: 75, y: 20 },
  { id: 3, label: 'Clear', sublabel: 'Strategy', desc: 'A clear, data-informed roadmap for value creation and growth.',                      x: 50, y: 50 },
  { id: 4, label: 'Precise', sublabel: 'Timing',   desc: 'Identifying inflection points where opportunity and execution converge.',            x: 25, y: 80 },
  { id: 5, label: 'Global', sublabel: 'Network',  desc: 'Global relationships that accelerate growth and open doors.',                       x: 75, y: 80 },
];

/* ─────────────────────────────────────────────
   Flowstate Convergence — magnetic orbs met mobile fix
   ───────────────────────────────────────────── */
function ConvergenceCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const orbRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mouseRef = useRef({ x: 50, y: 50 });
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [touchedId, setTouchedId] = useState<number | null>(null);
  const isMobile = useRef(false);

  useEffect(() => {
    isMobile.current = window.innerWidth < 768;
    const handleResize = () => { isMobile.current = window.innerWidth < 768; };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const els = orbRefs.current;
    if (!els.length) return;

    const current: { x: number; y: number }[] = orbs.map(() => ({ x: 0, y: 0 }));
    let running = true;

    const tick = () => {
      if (!running) return;
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      for (let i = 0; i < orbs.length; i++) {
        const orb = orbs[i];
        const dx = mx - orb.x;
        const dy = my - orb.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const pull = Math.max(0, 1 - dist / 38);
        const targetX = dx * pull * 0.2;
        const targetY = dy * pull * 0.2;

        current[i].x += (targetX - current[i].x) * 0.1;
        current[i].y += (targetY - current[i].y) * 0.1;

        const el = els[i];
        if (el) {
          el.style.transform = `translate(${current[i].x}%, ${current[i].y}%)`;
        }
      }
      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
    return () => { running = false; };
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    mouseRef.current = {
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    };
  }, []);

  const handleMouseLeave = useCallback(() => {
    mouseRef.current = { x: 50, y: 50 };
    setHoveredId(null);
  }, []);

  const handleOrbClick = useCallback((id: number) => {
    if (isMobile.current) {
      setTouchedId((prev) => (prev === id ? null : id));
    }
  }, []);

  const activeId = hoveredId ?? touchedId;

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full max-w-4xl mx-auto aspect-square lg:aspect-[4/3] cursor-default select-none"
    >
      {/* Connection lines */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
        {orbs.map((a) =>
          orbs.filter((b) => b.id > a.id).map((b) => {
            const connected = activeId === a.id || activeId === b.id;
            return (
              <line
                key={`${a.id}-${b.id}`}
                x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                stroke={connected ? '#162A22' : '#B8C8D8'}
                strokeWidth={connected ? 0.5 : 0.12}
                opacity={connected ? 0.25 : 0.08}
                strokeDasharray={connected ? 'none' : '1 5'}
                className="transition-all duration-500"
              />
            );
          })
        )}
      </svg>

      {/* Center glow */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(184,200,216,0.1), transparent)',
          filter: 'blur(16px)',
        }}
      />

      {/* Orbs */}
      {orbs.map((orb, i) => {
        const center = i === 2;
        const size = center ? 150 : 120;
        const isActive = activeId === orb.id;
        return (
          <div
            key={orb.id}
            ref={(el) => { orbRefs.current[i] = el; }}
            onMouseEnter={() => setHoveredId(orb.id)}
            onMouseLeave={() => { setHoveredId(null); setTouchedId(null); }}
            onClick={() => handleOrbClick(orb.id)}
            className="absolute"
            style={{
              left: `calc(${orb.x}% - ${size / 2}px)`,
              top: `calc(${orb.y}% - ${size / 2}px)`,
              width: size,
              height: size,
              willChange: 'transform',
              zIndex: isActive ? 30 : 10,
            }}
          >
            <div
              className={`w-full h-full rounded-full flex flex-col items-center justify-center transition-[box-shadow,border,background] duration-300 cursor-pointer ${
                isActive ? 'shadow-2xl shadow-brand-green/20' : ''
              }`}
              style={{
                background: isActive
                  ? 'radial-gradient(circle at 40% 35%, #f5f4f1, #e8e5de)'
                  : 'radial-gradient(circle at 40% 35%, rgba(255,255,255,0.92), rgba(248,247,244,0.5))',
                border: isActive
                  ? '1.5px solid rgba(22,42,34,0.15)'
                  : '1px solid rgba(22,42,34,0.06)',
                backdropFilter: 'blur(2px)',
                transform: `scale(${isActive ? 1.08 : 1})`,
              }}
            >
              <span className={`font-heading font-bold leading-tight ${center ? 'text-lg' : 'text-sm'} ${isActive ? 'text-brand-green' : 'text-brand-green/70'}`}>
                {orb.label}
              </span>
              <span className={`font-heading font-bold leading-tight ${center ? 'text-lg' : 'text-sm'} ${isActive ? 'text-brand-green' : 'text-brand-green/50'}`}>
                {orb.sublabel}
              </span>
            </div>

            {/* Tooltip — desktop: boven, mobiel: onder met altijd zichtbare anchor */}
            <div
              className={`absolute left-1/2 -translate-x-1/2 transition-all duration-300 z-20 ${
                isActive ? 'opacity-100 translate-y-2 pointer-events-auto' : 'opacity-0 translate-y-0 pointer-events-none'
              }`}
              style={{
                top: '100%',
                width: 'clamp(140px, 40vw, 200px)',
                marginTop: '4px',
              }}
            >
              <div className="px-3 py-2.5 rounded-lg text-[11px] leading-relaxed text-center shadow-lg"
                style={{ backgroundColor: 'rgba(22,42,34,0.95)', color: '#E8E1D6' }}>
                {orb.desc}
              </div>
            </div>

            {/* Mobiel: hint dat je kunt tikken */}
            {!isActive && isMobile.current && (
              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
                <span className="text-[9px] uppercase tracking-widest text-brand-green/30">Tap</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Investment Strategy page
   ───────────────────────────────────────────── */
export default function InvestmentStrategy() {
  return (
    <>
      <PageMeta path="/investment-strategy" />

      {/* ════════════════════════════════════════════
          HERO — 3D Gyroscope Armillary Sphere
          ════════════════════════════════════════════ */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#0A100D]">
        <StrategyGyroscopeCanvas />
        {/* Semi-transparent overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A100D]/30 via-transparent to-[#0A100D]/70 pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center w-full py-20">
          <ScrollReveal>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
              Investment Strategy
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-white/70 max-w-4xl mx-auto leading-relaxed">
              Exceptional investments are never created by capital alone. We invest where vision,
              expertise, technology and timing align, combining strategic capital with active
              operational involvement to create lasting value for investors, businesses and society.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          THE FLOWSTATE CONVERGENCE — orbs
          ════════════════════════════════════════════ */}
      <SectionWrapper className="overflow-hidden">
        <ScrollReveal>
          <p className="text-brand-blue/70 text-sm font-bold uppercase tracking-[0.2em] text-center mb-2">
            — The Flowstate Convergence —
          </p>
          <h2 className="font-heading text-3xl lg:text-4xl font-bold text-brand-green text-center mb-10">
            Where Momentum Takes Form
          </h2>
        </ScrollReveal>

        <ConvergenceCanvas />
      </SectionWrapper>

      {/* ════════════════════════════════════════════
          PHILOSOPHY — met canvas animatie
          ════════════════════════════════════════════ */}
      <SectionWrapper>
        <CelestialStrategyCanvas />
        <div className="relative z-10 max-w-4xl mx-auto">
          <ScrollReveal>
            <div className="bg-brand-green rounded-2xl p-8 lg:p-12 shadow-xl">
              <p className="text-brand-blue/60 text-sm font-bold uppercase tracking-[0.2em] mb-2">
                — Philosophy —
              </p>
              <h2 className="font-heading text-3xl lg:text-4xl font-bold text-white mb-6">
                The Flowstate Investment Philosophy
              </h2>
              <div className="space-y-4 text-white/70 leading-relaxed">
                <p>
                  At Flowstate Capital, we believe exceptional investments are never created by capital alone.
                  They emerge when the right people, capital, strategy, timing and network come together in
                  perfect alignment.
                </p>
                <p>
                  This philosophy shapes every investment we make. Rather than acting as passive investors,
                  we work alongside founders, management teams and fellow investors, contributing operational
                  expertise, international relationships and technological innovation to accelerate sustainable growth.
                </p>
                <p>
                  Our investment decisions are guided by disciplined analysis, entrepreneurial experience and a
                  long-term perspective. We actively leverage Artificial Intelligence throughout our investment
                  process and portfolio companies, enabling better decision-making, greater operational efficiency
                  and deeper insights across every stage of the investment lifecycle.
                </p>
                <p>
                  For us, investing is not simply about generating financial returns. It is about identifying
                  businesses that deserve to succeed, creating meaningful value for investors while contributing
                  positively to society through innovation, responsible entrepreneurship and sustainable long-term growth.
                </p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </SectionWrapper>
      {/* ════════════════════════════════════════════
          HOW WE INVEST — interactive 3D cards
          ════════════════════════════════════════════ */}
      <SectionWrapper>
        <ScrollReveal>
          <p className="text-brand-blue/70 text-sm font-bold uppercase tracking-[0.2em] text-center mb-2">
            — How We Invest —
          </p>
          <h2 className="font-heading text-3xl lg:text-4xl font-bold text-brand-green text-center mb-12">
            From Opportunity to Impact
          </h2>
        </ScrollReveal>

        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                num: '01',
                title: 'Deep Sector Research',
                desc: 'Continuous analysis of market trends, regulatory shifts, and technological disruption across our four core sectors.',
              },
              {
                num: '02',
                title: 'Proprietary Network',
                desc: 'Our global network of industry experts, entrepreneurs, and advisors provides access to off-market opportunities.',
              },
              {
                num: '03',
                title: 'Rigorous Due Diligence',
                desc: 'Every potential investment undergoes comprehensive financial, legal, operational, and ESG due diligence.',
              },
              {
                num: '04',
                title: 'Momentum Analysis',
                desc: 'We assess not just the current state of a business, but its trajectory — identifying inflection points that signal exceptional potential.',
              },
              {
                num: '05',
                title: 'Execution with Speed',
                desc: 'When the moment is right, we move decisively. Our efficient deal execution and rapid capital deployment ensure we capture value before it becomes apparent to the broader market.',
              },
            ].map((step, i) => (
              <ScrollReveal key={step.title} delay={i * 60}>
                <ProcessCard3D num={step.num} title={step.title} desc={step.desc} index={i} />
              </ScrollReveal>
            ))}
        </div>
        </div>
      </SectionWrapper>
      {/* ════════════════════════════════════════════
          SELECTIVE BY DESIGN — Quality over Quantity
          ════════════════════════════════════════════ */}
      <SectionWrapper dark className="relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]">
          <div className="absolute top-1/2 left-1/2 w-72 h-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-blue blur-3xl" />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <ScrollReveal>
            <p className="text-brand-blue/60 text-sm font-bold uppercase tracking-[0.2em] mb-2">
              — Selective by Design —
            </p>
            <h2 className="font-heading text-3xl lg:text-4xl font-bold text-white mb-6">
              Quality Over Quantity
            </h2>
            <div className="space-y-4 text-white/60 leading-relaxed max-w-3xl mx-auto">
              <p>
                Quality over quantity is not just a phrase — it is a commitment. We evaluate hundreds
                of opportunities each year but invest in only a select few. This discipline allows us
                to devote the time, attention, and resources that each portfolio company deserves.
              </p>
              <p>
                When we invest, we invest alongside our partners with meaningful capital and active
                involvement. We take board seats, provide strategic guidance, leverage our network,
                and support operational execution. Our success is measured by the success of the
                companies and partners we back.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </SectionWrapper>
    </>
  );
}