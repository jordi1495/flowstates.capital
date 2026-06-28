import { useRef, useEffect, memo } from 'react';

// ═══════════════════════════════════════════════════════════════════════════
// StepFlowCanvas — Animated energy pathway behind "How We Invest" grid
//
// Renders a flowing energy river that connects the step cards in sequence
// (1→2→3→4→5). Particles flow along the path, and the cursor acts as a 
// gravitational attractor that pulls nearby particles and brightens segments.
// ═══════════════════════════════════════════════════════════════════════════

const GRID_COLS = 3;
const TOTAL_STEPS = 5;
const PARTICLE_COUNT = 50;
const BG_DOTS = 40;

// Brand colors
const GREEN = [22, 42, 34];
const BLUE = [184, 200, 216];
const BEIGE = [232, 225, 214];

type V2 = { x: number; y: number };

interface FlowParticle {
  progress: number;    // 0→1 along the path
  speed: number;
  size: number;
  alpha: number;
  hue: 'blue' | 'green' | 'beige';
  wobble: number;
}

interface BgDot {
  x: number; y: number;
  baseX: number; baseY: number;
  size: number;
  alpha: number;
  phase: number;
}

export default memo(function StepFlowCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef<V2>({ x: -9999, y: -9999 });
  const smoothMouseRef = useRef<V2>({ x: 0, y: 0 });
  
  // Store computed card center positions (in canvas coords)
  const cardCentersRef = useRef<V2[]>([
    { x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 },
  ]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1;
    let animId = 0;
    let t = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      updateCardPositions();
    };

    const updateCardPositions = () => {
      const cards = container.querySelectorAll('[data-step-card]');
      const containerRect = container.getBoundingClientRect();
      cards.forEach((el, i) => {
        if (i >= TOTAL_STEPS) return;
        const rect = el.getBoundingClientRect();
        cardCentersRef.current[i] = {
          x: rect.left + rect.width / 2 - containerRect.left,
          y: rect.top + rect.height / 2 - containerRect.top,
        };
      });
    };

    // Build smooth path through all 5 card centers using catmull-rom-like interpolation
    const getPathPoint = (centers: V2[], progress: number): V2 => {
      const totalSegments = centers.length - 1;
      const rawIdx = progress * totalSegments;
      const idx = Math.min(Math.floor(rawIdx), totalSegments - 1);
      const frac = rawIdx - idx;

      const p0 = centers[Math.max(0, idx - 1)];
      const p1 = centers[idx];
      const p2 = centers[Math.min(centers.length - 1, idx + 1)];
      const p3 = centers[Math.min(centers.length - 1, idx + 2)];

      // Catmull-Rom
      const t2 = frac * frac;
      const t3 = t2 * frac;
      return {
        x: 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * frac + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y: 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * frac + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
      };
    };

    // Init particles
    const particles: FlowParticle[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        progress: Math.random(),
        speed: 0.0003 + Math.random() * 0.0012,
        size: 1 + Math.random() * 3,
        alpha: 0.12 + Math.random() * 0.3,
        hue: (['blue', 'green', 'beige'] as const)[Math.floor(Math.random() * 3)],
        wobble: Math.random() * Math.PI * 2,
      });
    }

    // Init background dots
    const dots: BgDot[] = [];
    for (let i = 0; i < BG_DOTS; i++) {
      dots.push({
        x: Math.random(), y: Math.random(),
        baseX: Math.random(), baseY: Math.random(),
        size: 0.8 + Math.random() * 2,
        alpha: 0.04 + Math.random() * 0.08,
        phase: Math.random() * Math.PI * 2,
      });
    }

    resize();
    // Recalculate card positions on resize and after layout settles
    const ro = new ResizeObserver(() => {
      resize();
    });
    ro.observe(container);
    // Also recalc when window resizes
    window.addEventListener('resize', resize);

    const handleMouse = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouseRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    };
    const handleLeave = () => {
      mouseRef.current = { x: -9999, y: -9999 };
    };

    container.addEventListener('mousemove', handleMouse);
    container.addEventListener('mouseleave', handleLeave);

    const render = () => {
      t += 0.016;

      // Smooth mouse
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const sm = smoothMouseRef.current;
      if (mx > -5000) {
        sm.x += (mx - sm.x) * 0.06;
        sm.y += (my - sm.y) * 0.06;
      } else {
        // Auto-drift along center of path
        const midPt = getPathPoint(cardCentersRef.current, 0.5);
        sm.x += (midPt.x - sm.x) * 0.02;
        sm.y += (midPt.y - sm.y) * 0.02;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const centers = cardCentersRef.current;

      // ── 1. Background dot grid ──
      for (const dot of dots) {
        const dx = (sm.x / w) - dot.baseX;
        const dy = (sm.y / h) - dot.baseY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const pull = mx > -5000 ? Math.min(1, 0.15 / (dist + 0.01)) : 0;
        
        dot.x = dot.baseX + dx * pull * 0.2 + Math.sin(t * 0.3 + dot.phase) * 0.01;
        dot.y = dot.baseY + dy * pull * 0.2 + Math.cos(t * 0.4 + dot.phase) * 0.01;

        const px = dot.x * w;
        const py = dot.y * h;
        const pulse = Math.sin(t * 0.5 + dot.phase) * 0.3 + 0.7;

        ctx.beginPath();
        ctx.arc(px, py, dot.size * pulse, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${BLUE[0]},${BLUE[1]},${BLUE[2]},${dot.alpha * pulse})`;
        ctx.fill();
      }

      // ── 2. Connection pathway (dim base path) ──
      if (centers[0].x > 0) {
        ctx.beginPath();
        const startPt = getPathPoint(centers, 0);
        ctx.moveTo(startPt.x, startPt.y);
        for (let i = 0; i <= 100; i++) {
          const pt = getPathPoint(centers, i / 100);
          ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = `rgba(${BLUE[0]},${BLUE[1]},${BLUE[2]},0.06)`;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 8]);
        ctx.lineDashOffset = -t * 15;
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // ── 3. Glowing segments near cursor ──
      if (centers[0].x > 0) {
        for (let seg = 0; seg < centers.length - 1; seg++) {
          const a = centers[seg];
          const b = centers[seg + 1];
          // Distance from cursor to segment midpoint
          const midX = (a.x + b.x) / 2;
          const midY = (a.y + b.y) / 2;
          const cdx = sm.x - midX;
          const cdy = sm.y - midY;
          const cdist = Math.sqrt(cdx * cdx + cdy * cdy);
          const maxDist = 250;
          const glow = cdist < maxDist ? Math.pow(1 - cdist / maxDist, 1.5) : 0.02;

          const pulse = Math.sin(t * 0.8 + seg * 1.2) * 0.2 + 0.8;
          const alpha = glow * 0.18 * pulse;

          if (alpha > 0.005) {
            // Glow layer
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(${BLUE[0]},${BLUE[1]},${BLUE[2]},${alpha * 1.3})`;
            ctx.lineWidth = 3 + glow * 4;
            ctx.shadowColor = `rgba(${BLUE[0]},${BLUE[1]},${BLUE[2]},${alpha * 0.6})`;
            ctx.shadowBlur = 10 + glow * 15;
            ctx.stroke();
            ctx.shadowBlur = 0;

            // Core line
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(${BEIGE[0]},${BEIGE[1]},${BEIGE[2]},${alpha * 0.8})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }

          // Tiny nodes at each card center
          const nodePulse = Math.sin(t * 0.7 + seg) * 0.2 + 0.8;
          const nodeAlpha = (0.06 + glow * 0.2) * nodePulse;
          if (nodeAlpha > 0.01) {
            const nodeGlow = ctx.createRadialGradient(a.x, a.y, 0, a.x, a.y, 8 + glow * 12);
            nodeGlow.addColorStop(0, `rgba(${GREEN[0]},${GREEN[1]},${GREEN[2]},${nodeAlpha})`);
            nodeGlow.addColorStop(1, 'transparent');
            ctx.fillStyle = nodeGlow;
            ctx.beginPath();
            ctx.arc(a.x, a.y, 8 + glow * 12, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        // Last node glow
        const last = centers[centers.length - 1];
        const lastNodeGlow = ctx.createRadialGradient(last.x, last.y, 0, last.x, last.y, 6);
        lastNodeGlow.addColorStop(0, `rgba(${GREEN[0]},${GREEN[1]},${GREEN[2]},0.06)`);
        lastNodeGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = lastNodeGlow;
        ctx.beginPath();
        ctx.arc(last.x, last.y, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      // ── 4. Flowing particles along the path ──
      if (centers[0].x > 0) {
        for (const p of particles) {
          p.progress = (p.progress + p.speed) % 1;

          const pt = getPathPoint(centers, p.progress);
          const wobX = Math.sin(t * 1.5 + p.wobble) * 3;
          const wobY = Math.cos(t * 1.3 + p.wobble) * 3;
          const px = pt.x + wobX;
          const py = pt.y + wobY;

          // Cursor attraction
          let attractX = 0, attractY = 0;
          if (mx > -5000) {
            const adx = mx - px;
            const ady = my - py;
            const adist = Math.sqrt(adx * adx + ady * ady);
            if (adist < 180) {
              const force = Math.pow(1 - adist / 180, 1.5) * 0.4;
              attractX = adx * force;
              attractY = ady * force;
            }
          }

          const finalX = px + attractX;
          const finalY = py + attractY;

          if (finalX > -20 && finalX < w + 20 && finalY > -20 && finalY < h + 20) {
            const hueMap = { blue: BLUE, green: GREEN, beige: BEIGE };
            const [hr, hg, hb] = hueMap[p.hue];
            const pulse = Math.sin(t * 2 + p.wobble) * 0.25 + 0.75;
            const alpha = p.alpha * pulse;

            // Glow
            const glow = ctx.createRadialGradient(finalX, finalY, 0, finalX, finalY, p.size * 4);
            glow.addColorStop(0, `rgba(${hr},${hg},${hb},${alpha})`);
            glow.addColorStop(1, 'transparent');
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(finalX, finalY, p.size * 4, 0, Math.PI * 2);
            ctx.fill();

            // Core
            ctx.beginPath();
            ctx.arc(finalX, finalY, p.size * 0.5, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${BEIGE[0]},${BEIGE[1]},${BEIGE[2]},${alpha * 1.4})`;
            ctx.fill();
          }
        }
      }

      // ── 5. Cursor ripple ──
      if (mx > -5000) {
        const rippleAlpha = 0.04 + Math.sin(t * 1.8) * 0.02;
        const ripple = ctx.createRadialGradient(sm.x, sm.y, 0, sm.x, sm.y, 60);
        ripple.addColorStop(0, `rgba(${BLUE[0]},${BLUE[1]},${BLUE[2]},${rippleAlpha})`);
        ripple.addColorStop(1, 'transparent');
        ctx.fillStyle = ripple;
        ctx.beginPath();
        ctx.arc(sm.x, sm.y, 60, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      window.removeEventListener('resize', resize);
      container.removeEventListener('mousemove', handleMouse);
      container.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative w-full">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      />
    </div>
  );
});