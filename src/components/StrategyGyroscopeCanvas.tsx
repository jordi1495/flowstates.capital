import { useRef, useEffect, useCallback } from 'react';

/* ─────────────────────────────────────────────
   3D ARMillary sphere / Gyroscope
   Interlocking rings + flowing particles + cursor parallax
   ───────────────────────────────────────────── */

type V3 = [number, number, number];

const vadd = (a: V3, b: V3): V3 => [a[0]+b[0], a[1]+b[1], a[2]+b[2]];
const vscale = (v: V3, s: number): V3 => [v[0]*s, v[1]*s, v[2]*s];
const vnorm = (v: V3): V3 => {
  const l = Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2]);
  return l > 0.0001 ? vscale(v, 1/l) : [0,0,0];
};
const vcross = (a: V3, b: V3): V3 => [
  a[1]*b[2] - a[2]*b[1],
  a[2]*b[0] - a[0]*b[2],
  a[0]*b[1] - a[1]*b[0],
];

// Rotate vector around arbitrary axis (Rodrigues' rotation formula)
function rotAxis(v: V3, axis: V3, angle: number): V3 {
  const ax = vnorm(axis);
  const c = Math.cos(angle), s = Math.sin(angle);
  const dot = v[0]*ax[0] + v[1]*ax[1] + v[2]*ax[2];
  const cross = vcross(ax, v);
  return [
    v[0]*c + cross[0]*s + ax[0]*dot*(1-c),
    v[1]*c + cross[1]*s + ax[1]*dot*(1-c),
    v[2]*c + cross[2]*s + ax[2]*dot*(1-c),
  ];
}

// Rotate around X axis
function rotX(v: V3, a: number): V3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [v[0], v[1]*c - v[2]*s, v[1]*s + v[2]*c];
}
// Rotate around Y axis
function rotY(v: V3, a: number): V3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [v[0]*c + v[2]*s, v[1], -v[0]*s + v[2]*c];
}

// Perspective projection
function proj(v: V3, cx: number, cy: number, fov: number): [number, number, number] {
  const s = fov / (fov + v[2]);
  return [cx + v[0]*s, cy - v[1]*s, s]; // s = depth scale
}

/* ── Ring definition ──────────────────────── */
interface Ring {
  axis: V3;          // rotation axis (normal of the ring plane)
  radius: number;
  speed: number;
  phase: number;
  strokeColor: string;
  strokeAlpha: number;
  glowColor: string;
  glowAlpha: number;
  particleCount: number;
  particleColor: string;
  particleAlpha: number;
  particleSpeed: number;
}

export default function StrategyGyroscopeCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });
  const targetRef = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1;
    let animId = 0;
    let t = 0;

    function resize() {
      const p = canvas!.parentElement;
      if (!p) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = p.offsetWidth;
      h = p.offsetHeight;
      canvas!.width = w * dpr;
      canvas!.height = h * dpr;
    }
    resize();
    window.addEventListener('resize', resize);

    // ── Define rings ──────────────────────────
    const baseR = Math.min(w, h) * 0.32;
    const rings: Ring[] = [
      {
        axis: [0, 1, 0],
        radius: baseR * 1.0,
        speed: 0.25,
        phase: 0,
        strokeColor: '#E8E1D6',
        strokeAlpha: 0.60,
        glowColor: '#E8E1D6',
        glowAlpha: 0.15,
        particleCount: 40,
        particleColor: '#E8E1D6',
        particleAlpha: 0.80,
        particleSpeed: 0.7,
      },
      {
        axis: [1, 0.15, 0],
        radius: baseR * 0.92,
        speed: -0.32,
        phase: Math.PI * 0.3,
        strokeColor: '#B8C8D8',
        strokeAlpha: 0.50,
        glowColor: '#B8C8D8',
        glowAlpha: 0.12,
        particleCount: 35,
        particleColor: '#B8C8D8',
        particleAlpha: 0.75,
        particleSpeed: 0.6,
      },
      {
        axis: [0.2, 0.1, -1],
        radius: baseR * 0.85,
        speed: 0.38,
        phase: Math.PI * 0.6,
        strokeColor: '#E8E1D6',
        strokeAlpha: 0.55,
        glowColor: '#E8E1D6',
        glowAlpha: 0.12,
        particleCount: 38,
        particleColor: '#E8E1D6',
        particleAlpha: 0.78,
        particleSpeed: 0.8,
      },
      {
        axis: [-0.1, -0.08, -1],
        radius: baseR * 0.72,
        speed: -0.28,
        phase: Math.PI * 0.9,
        strokeColor: '#B8C8D8',
        strokeAlpha: 0.45,
        glowColor: '#B8C8D8',
        glowAlpha: 0.10,
        particleCount: 30,
        particleColor: '#B8C8D8',
        particleAlpha: 0.70,
        particleSpeed: 0.55,
      },
      {
        axis: [-0.6, 0.8, 0.2],
        radius: baseR * 0.62,
        speed: 0.45,
        phase: Math.PI * 1.4,
        strokeColor: '#E8E1D6',
        strokeAlpha: 0.50,
        glowColor: '#E8E1D6',
        glowAlpha: 0.10,
        particleCount: 25,
        particleColor: '#E8E1D6',
        particleAlpha: 0.72,
        particleSpeed: 0.65,
      },
    ];

    // Precompute ring sample points (unit circle in XY plane, then rotated to ring plane)
    const SEGMENTS = 160;
    const ringData: { basePts: V3[]; particles: number[] }[] = rings.map((ring) => {
      const basePts: V3[] = [];
      for (let i = 0; i < SEGMENTS; i++) {
        const angle = (i / SEGMENTS) * Math.PI * 2;
        basePts.push([Math.cos(angle), Math.sin(angle), 0]);
      }
      // Particle positions (random angles around the ring)
      const particles: number[] = [];
      for (let i = 0; i < ring.particleCount; i++) {
        particles.push(Math.random() * Math.PI * 2);
      }
      return { basePts, particles };
    });

    // Ambient floating particles (3D)
    const ambientParticles: { pos: V3; vel: V3; size: number; alpha: number; phase: number }[] = [];
    for (let i = 0; i < 50; i++) {
      const angle = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = baseR * (0.8 + Math.random() * 1.0);
      ambientParticles.push({
        pos: [r * Math.sin(phi) * Math.cos(angle), r * Math.sin(phi) * Math.sin(angle), r * Math.cos(phi)],
        vel: [(Math.random()-0.5)*0.3, (Math.random()-0.5)*0.3, (Math.random()-0.5)*0.3],
        size: 0.8 + Math.random() * 2.2,
        alpha: 0.15 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Central core pulse energy — multiple layered rings
    const energyPulses: { progress: number; speed: number; axis: V3; radius: number; alpha: number }[] = [];
    for (let i = 0; i < 4; i++) {
      energyPulses.push({
        progress: Math.random(),
        speed: 0.003 + Math.random() * 0.005,
        axis: vnorm([Math.random()-0.5, Math.random()-0.5, Math.random()-0.5]),
        radius: baseR * (0.15 + Math.random() * 0.4),
        alpha: 0.08 + Math.random() * 0.12,
      });
    }

    function hexToRgba(hex: string, alpha: number): string {
      const r = parseInt(hex.slice(1,3), 16);
      const g = parseInt(hex.slice(3,5), 16);
      const b = parseInt(hex.slice(5,7), 16);
      return `rgba(${r},${g},${b},${alpha})`;
    }

    function render() {
      t += 0.012;
      const cx = w / 2;
      const cy = h / 2;
      const fov = Math.max(w, h) * 1.0;

      // Smooth mouse follow
      mouseRef.current.x += (targetRef.current.x - mouseRef.current.x) * 0.04;
      mouseRef.current.y += (targetRef.current.y - mouseRef.current.y) * 0.04;

      // Mouse tilt angles (gentle)
      const tiltX = (mouseRef.current.y - 0.5) * Math.PI * 0.4;
      const tiltY = (mouseRef.current.x - 0.5) * Math.PI * 0.4;
      const breath = Math.sin(t * 0.3) * 0.03 + 1;

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, w, h);

      // ═══════════════════════════════
      // BACKGROUND — deep green-black with central glow
      // ═══════════════════════════════
      const bgGrad = ctx!.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.65);
      bgGrad.addColorStop(0, 'rgba(22,42,34,0.18)');
      bgGrad.addColorStop(0.3, 'rgba(15,30,24,0.08)');
      bgGrad.addColorStop(0.6, 'rgba(8,16,12,0.04)');
      bgGrad.addColorStop(1, 'transparent');
      ctx!.fillStyle = bgGrad;
      ctx!.fillRect(0, 0, w, h);

      // ═══════════════════════════════
      // RENDER RINGS (sorted by depth)
      // ═══════════════════════════════

      // Compute all ring projections
      interface RingRender {
        ring: Ring;
        ringIdx: number;
        projectedPts: [number, number, number][];
        avgDepth: number;
        particles: [number, number, number][];
      }

      const ringRenders: RingRender[] = rings.map((ring, ringIdx) => {
        const data = ringData[ringIdx];
        const ringAngle = t * ring.speed + ring.phase;

        // Project ring points
        const projectedPts: [number, number, number][] = data.basePts.map((pt) => {
          // Scale to ring radius
          let p: V3 = vscale(pt, ring.radius * breath);
          // Rotate around ring's own axis
          p = rotAxis(p, ring.axis, ringAngle);
          // Apply global mouse tilt
          p = rotX(p, tiltX);
          p = rotY(p, tiltY);
          // Push back in Z for perspective
          p[2] += fov * 0.55;
          return proj(p, cx, cy, fov);
        });

        const avgDepth = projectedPts.reduce((s, p) => s + p[2], 0) / projectedPts.length;

        // Project particles
        const particles: [number, number, number][] = data.particles.map((angle, pi) => {
          // Advance particle
          data.particles[pi] = angle + ring.particleSpeed * 0.015;
          const pAngle = data.particles[pi];
          let pp: V3 = [Math.cos(pAngle) * ring.radius * breath, Math.sin(pAngle) * ring.radius * breath, 0];
          pp = rotAxis(pp, ring.axis, ringAngle);
          pp = rotX(pp, tiltX);
          pp = rotY(pp, tiltY);
          pp[2] += fov * 0.55;
          const projP = proj(pp, cx, cy, fov);
          return projP;
        });

        return { ring, ringIdx, projectedPts, avgDepth, particles };
      });

      // Sort by depth (back to front)
      ringRenders.sort((a, b) => a.avgDepth - b.avgDepth);

      // Draw each ring
      for (const rr of ringRenders) {
        const { ring, projectedPts, avgDepth, particles } = rr;
        const depthNorm = Math.max(0.25, Math.min(1, (avgDepth - 0.3) / 0.7));

        // ── Ring glow (soft halo behind ring) ──
        const glowAlpha = ring.glowAlpha * depthNorm;
        ctx!.save();
        ctx!.filter = `blur(${6 * dpr}px)`;
        ctx!.beginPath();
        ctx!.moveTo(projectedPts[0][0], projectedPts[0][1]);
        for (let i = 1; i < projectedPts.length; i++) {
          ctx!.lineTo(projectedPts[i][0], projectedPts[i][1]);
        }
        ctx!.closePath();
        ctx!.strokeStyle = hexToRgba(ring.glowColor, glowAlpha);
        ctx!.lineWidth = 4 * dpr * depthNorm;
        ctx!.stroke();
        ctx!.restore();

        // ── Ring stroke (main visible ring) ──
        ctx!.beginPath();
        ctx!.moveTo(projectedPts[0][0], projectedPts[0][1]);
        for (let i = 1; i < projectedPts.length; i++) {
          ctx!.lineTo(projectedPts[i][0], projectedPts[i][1]);
        }
        ctx!.closePath();
        ctx!.strokeStyle = hexToRgba(ring.strokeColor, ring.strokeAlpha * depthNorm);
        ctx!.lineWidth = 1.8 * dpr * depthNorm;
        ctx!.lineCap = 'round';
        ctx!.lineJoin = 'round';
        ctx!.stroke();

        // ── Inner thin highlight line ──
        ctx!.beginPath();
        ctx!.moveTo(projectedPts[0][0], projectedPts[0][1]);
        for (let i = 1; i < projectedPts.length; i++) {
          ctx!.lineTo(projectedPts[i][0], projectedPts[i][1]);
        }
        ctx!.closePath();
        ctx!.strokeStyle = hexToRgba('#FFFFFF', 0.08 * depthNorm);
        ctx!.lineWidth = 0.4 * dpr;
        ctx!.stroke();

        // ── Ring particles (glowing dots flowing along ring) ──
        for (const [px, py, pz] of particles) {
          const pDepthNorm = Math.max(0.2, pz);
          const pulseSize = Math.sin(t * 2.5 + px * 0.01) * 0.3 + 0.7;

          // Outer glow
          const pGlow = ctx!.createRadialGradient(px, py, 0, px, py, 5 * dpr * pDepthNorm);
          pGlow.addColorStop(0, hexToRgba(ring.particleColor, ring.particleAlpha * 0.6 * pDepthNorm * pulseSize));
          pGlow.addColorStop(1, 'transparent');
          ctx!.fillStyle = pGlow;
          ctx!.beginPath();
          ctx!.arc(px, py, 5 * dpr * pDepthNorm, 0, Math.PI * 2);
          ctx!.fill();

          // Core dot
          ctx!.beginPath();
          ctx!.arc(px, py, 1.8 * dpr * pDepthNorm * pulseSize, 0, Math.PI * 2);
          ctx!.fillStyle = hexToRgba('#FFFFFF', ring.particleAlpha * 0.9 * pDepthNorm * pulseSize);
          ctx!.fill();
        }
      }

      // ═══════════════════════════════
      // CENTRAL CORE — bright pulsing nucleus
      // ═══════════════════════════════
      const corePulse = Math.sin(t * 0.6) * 0.2 + 0.8;
      const coreR = baseR * 0.08 * corePulse;

      // Outer core glow
      const coreGlow = ctx!.createRadialGradient(cx, cy, 0, cx, cy, coreR * 8);
      coreGlow.addColorStop(0, 'rgba(232,225,214,0.25)');
      coreGlow.addColorStop(0.15, 'rgba(22,42,34,0.18)');
      coreGlow.addColorStop(0.4, 'rgba(22,42,34,0.06)');
      coreGlow.addColorStop(1, 'transparent');
      ctx!.fillStyle = coreGlow;
      ctx!.beginPath();
      ctx!.arc(cx, cy, coreR * 8, 0, Math.PI * 2);
      ctx!.fill();

      // Mid glow
      const midGlow = ctx!.createRadialGradient(cx, cy, 0, cx, cy, coreR * 3);
      midGlow.addColorStop(0, 'rgba(255,255,255,0.5)');
      midGlow.addColorStop(0.3, 'rgba(232,225,214,0.3)');
      midGlow.addColorStop(1, 'transparent');
      ctx!.fillStyle = midGlow;
      ctx!.beginPath();
      ctx!.arc(cx, cy, coreR * 3, 0, Math.PI * 2);
      ctx!.fill();

      // Core dot
      ctx!.beginPath();
      ctx!.arc(cx, cy, coreR, 0, Math.PI * 2);
      ctx!.fillStyle = 'rgba(255,255,255,0.85)';
      ctx!.fill();

      // ═══════════════════════════════
      // ENERGY PULSES — expanding wave rings from center
      // ═══════════════════════════════
      for (const pulse of energyPulses) {
        pulse.progress += pulse.speed;
        if (pulse.progress > 1.3) pulse.progress = -0.1;

        const alpha = pulse.alpha * Math.max(0, 1 - Math.abs(pulse.progress - 0.5) * 2);
        if (alpha < 0.005) continue;

        const r = pulse.radius * (0.2 + pulse.progress * 1.8);
        // Generate points for pulse ring
        const pulsePts: [number, number][] = [];
        for (let i = 0; i < 64; i++) {
          const a = (i / 64) * Math.PI * 2;
          let pp: V3 = [Math.cos(a) * r, Math.sin(a) * r, 0];
          pp = rotAxis(pp, pulse.axis, 0);
          pp = rotX(pp, tiltX);
          pp = rotY(pp, tiltY);
          pp[2] += fov * 0.55;
          const [sx, sy] = proj(pp, cx, cy, fov);
          pulsePts.push([sx, sy]);
        }

        ctx!.beginPath();
        ctx!.moveTo(pulsePts[0][0], pulsePts[0][1]);
        for (let i = 1; i < pulsePts.length; i++) {
          ctx!.lineTo(pulsePts[i][0], pulsePts[i][1]);
        }
        ctx!.closePath();
        ctx!.strokeStyle = `rgba(232,225,214,${alpha})`;
        ctx!.lineWidth = 0.8 * dpr;
        ctx!.stroke();
      }

      // ═══════════════════════════════
      // AMBIENT PARTICLES — floating dust
      // ═══════════════════════════════
      for (const p of ambientParticles) {
        p.pos = vadd(p.pos, p.vel);
        // Keep within a sphere
        const dist = Math.sqrt(p.pos[0]*p.pos[0] + p.pos[1]*p.pos[1] + p.pos[2]*p.pos[2]);
        if (dist > baseR * 1.8 || dist < baseR * 0.3) {
          const angle = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const nr = baseR * (0.8 + Math.random() * 1.0);
          p.pos = [nr * Math.sin(phi) * Math.cos(angle), nr * Math.sin(phi) * Math.sin(angle), nr * Math.cos(phi)];
        }

        let pp = rotX(p.pos, tiltX);
        pp = rotY(pp, tiltY);
        pp[2] += fov * 0.55;
        const [sx, sy, sz] = proj(pp, cx, cy, fov);

        const pulseAlpha = p.alpha * (0.5 + Math.sin(t * 0.4 + p.phase) * 0.5) * Math.max(0.2, sz);
        ctx!.beginPath();
        ctx!.arc(sx, sy, p.size * sz * dpr, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(184,200,216,${pulseAlpha})`;
        ctx!.fill();
      }

      // ═══════════════════════════════
      // VIGNETTE — subtle dark edges
      // ═══════════════════════════════
      const vigGrad = ctx!.createRadialGradient(cx, cy, Math.max(w,h)*0.3, cx, cy, Math.max(w,h)*0.75);
      vigGrad.addColorStop(0, 'transparent');
      vigGrad.addColorStop(1, 'rgba(8,16,12,0.55)');
      ctx!.fillStyle = vigGrad;
      ctx!.fillRect(0, 0, w, h);

      animId = requestAnimationFrame(render);
    }

    function handleMouseMove(e: MouseEvent) {
      const rect = canvas!.getBoundingClientRect();
      targetRef.current.x = (e.clientX - rect.left) / rect.width;
      targetRef.current.y = (e.clientY - rect.top) / rect.height;
    }
    function handleMouseLeave() {
      targetRef.current.x = 0.5;
      targetRef.current.y = 0.5;
    }

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);
    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    targetRef.current.x = (e.clientX - rect.left) / rect.width;
    targetRef.current.y = (e.clientY - rect.top) / rect.height;
  }, []);

  const handleMouseLeave = useCallback(() => {
    targetRef.current.x = 0.5;
    targetRef.current.y = 0.5;
  }, []);

  return (
    <canvas
      ref={canvasRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="absolute inset-0 w-full h-full cursor-crosshair"
      aria-hidden="true"
    />
  );
}