import { useRef, useEffect, memo } from 'react';

/* ═══════════════════════════════════════════════════════════════
   TYPES
   ═══════════════════════════════════════════════════════════════ */

interface OrbitingSphere {
  angle: number;
  speed: number;
  dist: number;
  size: number;
  hue: number;
  phase: number;
  orbitTilt: number;
  orbitEccentricity: number;
  pulse: number;
}

interface EnergyParticle {
  sphereIndex: number;
  progress: number;
  speed: number;
  size: number;
  alpha: number;
  phase: number;
}

interface AmbientStar {
  x: number;
  y: number;
  size: number;
  alpha: number;
  phase: number;
  vx: number;
  vy: number;
}

interface CursorTrail {
  x: number;
  y: number;
  life: number;
  size: number;
}

/* ═══════════════════════════════════════════════════════════════
   CONSTANTS
   ═══════════════════════════════════════════════════════════════ */

const SPHERE_COUNT = 5;
const ENERGY_PER_SPHERE = 40;
const STAR_COUNT = 80;
const MAX_TRAIL = 30;

// Each sphere gets a distinct hue: gold, blue, sage, sky, amber
const SPHERE_DEFS = [
  { hue: 40,  sat: 20, light: 82, size: 14, dist: 0.30, speed: 0.004, orbitTilt: -0.25, eccentricity: 0.15 },
  { hue: 200, sat: 22, light: 75, size: 12, dist: 0.38, speed: 0.006, orbitTilt: 0.40,  eccentricity: 0.25 },
  { hue: 158, sat: 24, light: 55, size: 13, dist: 0.33, speed: 0.005, orbitTilt: 0.55,  eccentricity: 0.20 },
  { hue: 195, sat: 20, light: 78, size: 11, dist: 0.42, speed: 0.007, orbitTilt: -0.45, eccentricity: 0.12 },
  { hue: 35,  sat: 22, light: 80, size: 15, dist: 0.36, speed: 0.0055, orbitTilt: -0.30, eccentricity: 0.18 },
];

/* ═══════════════════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════════════════ */

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

/* ═══════════════════════════════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════════════════════════════ */

export default memo(function ServicesOrbitalScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -9999, y: -9999, tx: -9999, ty: -9999 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1, animId: number;

    /* ── Resize ── */
    const resize = () => {
      dpr = window.devicePixelRatio || 1;
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles();
    };

    /* ── State ── */
    const spheres: OrbitingSphere[] = [];
    const energyParticles: EnergyParticle[] = [];
    const stars: AmbientStar[] = [];
    const trail: CursorTrail[] = [];

    let globalT = 0;

    function initParticles() {
      // Init spheres
      spheres.length = 0;
      for (let i = 0; i < SPHERE_COUNT; i++) {
        const def = SPHERE_DEFS[i];
        spheres.push({
          angle: (i / SPHERE_COUNT) * Math.PI * 2 + Math.random() * 0.3,
          speed: def.speed,
          dist: def.dist,
          size: def.size,
          hue: def.hue,
          phase: Math.random() * Math.PI * 2,
          orbitTilt: def.orbitTilt,
          orbitEccentricity: def.eccentricity,
          pulse: 0,
        });
      }

      // Init energy particles
      energyParticles.length = 0;
      for (let si = 0; si < SPHERE_COUNT; si++) {
        for (let i = 0; i < ENERGY_PER_SPHERE; i++) {
          energyParticles.push({
            sphereIndex: si,
            progress: Math.random(),
            speed: 0.003 + Math.random() * 0.01,
            size: 0.8 + Math.random() * 2.2,
            alpha: 0.15 + Math.random() * 0.35,
            phase: Math.random() * Math.PI * 2,
          });
        }
      }

      // Init ambient stars
      stars.length = 0;
      for (let i = 0; i < STAR_COUNT; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          size: 0.5 + Math.random() * 2.5,
          alpha: 0.08 + Math.random() * 0.25,
          phase: Math.random() * Math.PI * 2,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
        });
      }
    }

    resize();
    window.addEventListener('resize', resize);

    /* ── Mouse events ── */
    const onMove = (e: MouseEvent) => {
      mouseRef.current.tx = e.clientX;
      mouseRef.current.ty = e.clientY;
    };
    const onLeave = () => {
      mouseRef.current.tx = -9999;
      mouseRef.current.ty = -9999;
    };
    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('mouseleave', onLeave);

    /* ── Draw ── */
    const draw = (timestamp: number) => {
      globalT = timestamp * 0.001;

      // Smooth mouse follow
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const tx = mouseRef.current.tx;
      const ty = mouseRef.current.ty;

      if (tx > -5000) {
        mouseRef.current.x += (tx - mx) * 0.08;
        mouseRef.current.y += (ty - my) * 0.08;
      } else {
        mouseRef.current.x += (-9999 - mx) * 0.02;
        mouseRef.current.y += (-9999 - my) * 0.02;
      }

      const cx = w / 2;
      const cy = h * 0.38; // Center slightly above middle for visual balance
      const scale = Math.min(w, h) * 0.52;

      ctx.clearRect(0, 0, w, h);

      /* ────────────────────────────────────────
         LAYER 0: Deep space background glow
         ──────────────────────────────────────── */
      const bgGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, scale * 1.4);
      bgGrad.addColorStop(0, 'rgba(22,42,34,0.15)');
      bgGrad.addColorStop(0.4, 'rgba(22,42,34,0.08)');
      bgGrad.addColorStop(0.8, 'rgba(22,42,34,0.02)');
      bgGrad.addColorStop(1, 'rgba(10,15,13,0.00)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      /* ────────────────────────────────────────
         LAYER 1: Ambient stars
         ──────────────────────────────────────── */
      for (const s of stars) {
        s.x += s.vx + Math.sin(globalT * 0.4 + s.phase) * 0.15;
        s.y += s.vy + Math.cos(globalT * 0.35 + s.phase) * 0.15;
        if (s.x < -20) s.x = w + 20;
        if (s.x > w + 20) s.x = -20;
        if (s.y < -20) s.y = h + 20;
        if (s.y > h + 20) s.y = -20;

        const starPulse = Math.sin(globalT * 0.8 + s.phase) * 0.4 + 0.6;
        const sg = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.size * 2.5);
        sg.addColorStop(0, `rgba(184,200,216,${s.alpha * starPulse * 0.7})`);
        sg.addColorStop(1, 'transparent');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 2.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(232,225,214,${s.alpha * starPulse})`;
        ctx.fill();
      }

      /* ────────────────────────────────────────
         LAYER 2: Orbital rings
         ──────────────────────────────────────── */
      for (let si = 0; si < SPHERE_COUNT; si++) {
        const def = SPHERE_DEFS[si];
        const r = def.dist * scale;
        const tilt = def.orbitTilt;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(tilt);
        ctx.scale(1, 0.28);

        // Dashed orbital ring
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.setLineDash([3, 15 + si * 4]);
        ctx.lineDashOffset = -globalT * 25 * (si + 1) * 0.4;
        ctx.strokeStyle = `hsla(${def.hue}, ${def.sat}%, ${def.light}%, 0.07)`;
        ctx.lineWidth = 0.6;
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.restore();
      }

      /* ────────────────────────────────────────
         LAYER 3: Energy streams (core ↔ spheres)
         ──────────────────────────────────────── */
      // Compute current sphere positions
      const spherePositions: { x: number; y: number }[] = [];

      for (let si = 0; si < SPHERE_COUNT; si++) {
        const s = spheres[si];
        s.angle += s.speed;
        if (s.angle > Math.PI * 2) s.angle -= Math.PI * 2;

        const baseX = Math.cos(s.angle) * s.dist * scale;
        const baseY = Math.sin(s.angle) * s.dist * scale * (1 - s.orbitEccentricity);

        // Apply orbital tilt (simple rotation)
        const tiltAngle = s.orbitTilt;
        const tiltedX = baseX * Math.cos(tiltAngle) - baseY * Math.sin(tiltAngle);
        const tiltedY = baseX * Math.sin(tiltAngle) + baseY * Math.cos(tiltAngle);

        spherePositions.push({ x: cx + tiltedX, y: cy + tiltedY });
      }

      // Draw energy streams as dashed curved lines
      for (let si = 0; si < SPHERE_COUNT; si++) {
        const def = SPHERE_DEFS[si];
        const sp = spherePositions[si];

        // Outer stream
        ctx.beginPath();
        const midX = (cx + sp.x) / 2 + Math.sin(globalT * 0.6 + si) * scale * 0.06;
        const midY = (cy + sp.y) / 2 + Math.cos(globalT * 0.5 + si) * scale * 0.06;
        ctx.moveTo(cx, cy);
        ctx.quadraticCurveTo(midX, midY, sp.x, sp.y);
        ctx.setLineDash([2, 12]);
        ctx.lineDashOffset = -globalT * 40 * (si + 1) * 0.7;
        ctx.strokeStyle = `hsla(${def.hue}, ${def.sat}%, ${def.light}%, 0.12)`;
        ctx.lineWidth = 0.7;
        ctx.stroke();
        ctx.setLineDash([]);

        // Inner brighter stream
        ctx.beginPath();
        const midX2 = (cx + sp.x) / 2 + Math.sin(globalT * 0.4 + si + 2) * scale * 0.04;
        const midY2 = (cy + sp.y) / 2 + Math.cos(globalT * 0.35 + si + 2) * scale * 0.04;
        ctx.moveTo(cx, cy);
        ctx.quadraticCurveTo(midX2, midY2, sp.x, sp.y);
        ctx.setLineDash([1, 18]);
        ctx.lineDashOffset = -globalT * 55 * (si + 1) * 0.6 + si * 10;
        ctx.strokeStyle = `hsla(${def.hue}, ${def.sat}%, ${def.light + 5}%, 0.08)`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
        ctx.setLineDash([]);
      }

      /* ────────────────────────────────────────
         LAYER 3.5: Energy particles flowing along streams
         ──────────────────────────────────────── */
      for (const ep of energyParticles) {
        ep.progress += ep.speed;
        if (ep.progress > 1) ep.progress = 0;

        const si = ep.sphereIndex;
        const sp = spherePositions[si];
        const def = SPHERE_DEFS[si];

        // Position along quadratic curve from core to sphere
        const t = ep.progress;
        const midX = (cx + sp.x) / 2 + Math.sin(globalT * 0.6 + si) * scale * 0.06;
        const midY = (cy + sp.y) / 2 + Math.cos(globalT * 0.5 + si) * scale * 0.06;

        const px = (1 - t) * (1 - t) * cx + 2 * (1 - t) * t * midX + t * t * sp.x;
        const py = (1 - t) * (1 - t) * cy + 2 * (1 - t) * t * midY + t * t * sp.y;

        const pulse = Math.sin(globalT * 1.2 + ep.phase) * 0.35 + 0.65;

        const eg = ctx.createRadialGradient(px, py, 0, px, py, ep.size * 2.5 * pulse);
        eg.addColorStop(0, `hsla(${def.hue}, ${def.sat}%, ${def.light + 5}%, ${ep.alpha * pulse * 0.8})`);
        eg.addColorStop(1, 'transparent');
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(px, py, ep.size * 2.5 * pulse, 0, Math.PI * 2);
        ctx.fill();

        // Bright core dot
        ctx.beginPath();
        ctx.arc(px, py, ep.size * 0.5 * pulse, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${def.hue === 40 || def.hue === 35 ? 40 : def.hue}, 15%, 88%, ${ep.alpha * pulse})`;
        ctx.fill();
      }

      /* ────────────────────────────────────────
         LAYER 4: Spheres with glow and cursor reaction
         ──────────────────────────────────────── */
      const mouseNearby = mx > -5000;

      for (let si = 0; si < SPHERE_COUNT; si++) {
        let sp = spherePositions[si];
        const def = SPHERE_DEFS[si];

        // Cursor interaction: gravitational pull
        if (mouseNearby) {
          const dx = mx - sp.x;
          const dy = my - sp.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const influenceRadius = scale * 0.55;

          if (dist < influenceRadius && dist > 1) {
            const force = (1 - dist / influenceRadius) * 0.45;
            const nx = dx / dist;
            const ny = dy / dist;
            sp = {
              x: sp.x + nx * force * scale * 0.08,
              y: sp.y + ny * force * scale * 0.08,
            };
            spheres[si].pulse = force * 0.7;
          } else {
            spheres[si].pulse *= 0.92;
          }
        } else {
          spheres[si].pulse *= 0.92;
        }

        const cursorPulse = clamp(spheres[si].pulse, 0, 0.7);
        const basePulse = Math.sin(globalT * 0.6 + spheres[si].phase) * 0.2 + 0.8;
        const totalPulse = basePulse + cursorPulse * 0.4;

        const r = def.size * totalPulse * dpr;

        // Large outer glow
        const glowSize = r * 8 + cursorPulse * r * 12;
        const outerGlow = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, glowSize);
        outerGlow.addColorStop(0, `hsla(${def.hue}, ${def.sat}%, ${def.light}%, ${0.18 + cursorPulse * 0.25})`);
        outerGlow.addColorStop(0.3, `hsla(${def.hue}, ${def.sat}%, ${def.light - 10}%, ${0.1 + cursorPulse * 0.15})`);
        outerGlow.addColorStop(0.7, `hsla(${def.hue}, ${def.sat}%, ${def.light}%, ${0.03 + cursorPulse * 0.04})`);
        outerGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = outerGlow;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, glowSize, 0, Math.PI * 2);
        ctx.fill();

        // Mid glow ring
        const midGlow = ctx.createRadialGradient(sp.x, sp.y, r * 0.8, sp.x, sp.y, r * 3.5);
        midGlow.addColorStop(0, `hsla(${def.hue}, ${def.sat}%, ${def.light + 8}%, ${0.12 + cursorPulse * 0.18})`);
        midGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = midGlow;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, r * 3.5, 0, Math.PI * 2);
        ctx.fill();

        // Sphere body
        const bodyGrad = ctx.createRadialGradient(sp.x - r * 0.25, sp.y - r * 0.25, r * 0.1, sp.x, sp.y, r);
        bodyGrad.addColorStop(0, `hsla(${def.hue}, ${def.sat + 5}%, ${def.light + 15}%, ${0.7 + cursorPulse * 0.2})`);
        bodyGrad.addColorStop(0.5, `hsla(${def.hue}, ${def.sat}%, ${def.light}%, ${0.5 + cursorPulse * 0.2})`);
        bodyGrad.addColorStop(1, `hsla(${def.hue}, ${def.sat - 5}%, ${def.light - 15}%, ${0.3 + cursorPulse * 0.15})`);
        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, r, 0, Math.PI * 2);
        ctx.fill();

        // Specular highlight
        ctx.beginPath();
        ctx.arc(sp.x - r * 0.3, sp.y - r * 0.3, r * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${0.2 + cursorPulse * 0.15})`;
        ctx.fill();

        // Ring around sphere (Saturn-like accent)
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y, r * 1.6, r * 0.35, spheres[si].orbitTilt + globalT * 0.1, 0, Math.PI * 2);
        ctx.strokeStyle = `hsla(${def.hue}, ${def.sat}%, ${def.light + 10}%, ${0.15 + cursorPulse * 0.12})`;
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }

      /* ────────────────────────────────────────
         LAYER 5: Central core
         ──────────────────────────────────────── */
      const corePulse = Math.sin(globalT * 0.4) * 0.15 + 0.85;
      const coreSize = scale * 0.08 * corePulse;

      // Massive outer core glow
      const coreOuter = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreSize * 12);
      coreOuter.addColorStop(0, 'rgba(232,225,214,0.12)');
      coreOuter.addColorStop(0.2, 'rgba(184,200,216,0.06)');
      coreOuter.addColorStop(0.5, 'rgba(22,42,34,0.03)');
      coreOuter.addColorStop(1, 'transparent');
      ctx.fillStyle = coreOuter;
      ctx.beginPath();
      ctx.arc(cx, cy, coreSize * 12, 0, Math.PI * 2);
      ctx.fill();

      // Mid core glow
      const coreMid = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreSize * 4);
      coreMid.addColorStop(0, 'rgba(255,245,230,0.25)');
      coreMid.addColorStop(0.3, 'rgba(232,225,214,0.15)');
      coreMid.addColorStop(0.7, 'rgba(184,200,216,0.06)');
      coreMid.addColorStop(1, 'transparent');
      ctx.fillStyle = coreMid;
      ctx.beginPath();
      ctx.arc(cx, cy, coreSize * 4, 0, Math.PI * 2);
      ctx.fill();

      // Core body
      const coreBody = ctx.createRadialGradient(cx - coreSize * 0.2, cy - coreSize * 0.2, 0, cx, cy, coreSize);
      coreBody.addColorStop(0, 'rgba(255,250,240,0.9)');
      coreBody.addColorStop(0.4, 'rgba(232,225,214,0.7)');
      coreBody.addColorStop(1, 'rgba(184,200,216,0.3)');
      ctx.fillStyle = coreBody;
      ctx.beginPath();
      ctx.arc(cx, cy, coreSize, 0, Math.PI * 2);
      ctx.fill();

      // Inner bright spark
      ctx.beginPath();
      ctx.arc(cx, cy, coreSize * 0.35, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fill();

      /* ────────────────────────────────────────
         LAYER 6: Cursor trail
         ──────────────────────────────────────── */
      if (mouseNearby) {
        trail.push({ x: mx, y: my, life: 1, size: 3 + Math.random() * 4 });
        if (trail.length > MAX_TRAIL) trail.splice(0, trail.length - MAX_TRAIL);
      }

      for (let i = 0; i < trail.length; i++) {
        const tr = trail[i];
        tr.life -= 0.025;
        if (tr.life <= 0) continue;

        const alpha = tr.life * 0.3;
        const tg = ctx.createRadialGradient(tr.x, tr.y, 0, tr.x, tr.y, tr.size * tr.life * 2);
        tg.addColorStop(0, `rgba(232,225,214,${alpha})`);
        tg.addColorStop(1, 'transparent');
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.arc(tr.x, tr.y, tr.size * tr.life * 2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Clean dead trail particles
      for (let i = trail.length - 1; i >= 0; i--) {
        if (trail[i].life <= 0) trail.splice(i, 1);
      }

      /* ────────────────────────────────────────
         LAYER 7: Vignette
         ──────────────────────────────────────── */
      const vig = ctx.createRadialGradient(cx, cy, scale * 0.6, cx, cy, scale * 1.5);
      vig.addColorStop(0, 'transparent');
      vig.addColorStop(1, 'rgba(10,15,13,0.50)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      // Top gradient blend for the green header
      const topBlend = ctx.createLinearGradient(0, 0, 0, h * 0.5);
      topBlend.addColorStop(0, 'rgba(22,42,34,0.55)');
      topBlend.addColorStop(0.3, 'rgba(22,42,34,0.15)');
      topBlend.addColorStop(1, 'transparent');
      ctx.fillStyle = topBlend;
      ctx.fillRect(0, 0, w, h * 0.5);

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ cursor: 'none' }}
      aria-hidden="true"
    />
  );
});
