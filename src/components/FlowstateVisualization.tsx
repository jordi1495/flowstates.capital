import { useEffect, useRef, memo } from 'react';

// ========================================================================
// Configuration
// ========================================================================

const FLUID_BLOBS = 7;
const PARTICLE_COUNT = 220;
const CONNECTION_DIST = 140;
const CHART_LINES = 4;
const META_NODES = 12;

// Brand-derived HSL palette
const PALETTE = [
  { h: 160, s: 38, l: 15 },  // brand-green deepest
  { h: 158, s: 36, l: 20 },  // brand-green
  { h: 155, s: 30, l: 28 },  // sage-forest
  { h: 150, s: 25, l: 40 },  // sage
  { h: 204, s: 29, l: 78 },  // brand-blue
  { h: 200, s: 25, l: 65 },  // muted sky
  { h: 40,  s: 20, l: 87 },  // brand-beige
];

const PARTICLE_PALETTE = [
  { h: 158, s: 30, l: 55 },
  { h: 200, s: 25, l: 78 },
  { h: 150, s: 20, l: 65 },
  { h: 40,  s: 15, l: 80 },
];

// ========================================================================
// Types
// ========================================================================

interface FluidBlob {
  x: number;
  y: number;
  radius: number;
  radiusBase: number;
  vx: number;
  vy: number;
  hue: number;
  saturation: number;
  lightness: number;
  alpha: number;
  phase: number;
}

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  baseX: number;
  baseY: number;
  phase: number;
  speed: number;
  hue: number;
  sat: number;
  light: number;
  isMeta: boolean;
  metaSize: number;   // 0 = normal, 1 = meta node
  targetX: number;
  targetY: number;
}

interface ChartLine {
  phase: number;
  speed: number;
  amplitude: number;
  hue: number;
  sat: number;
  light: number;
  baseYRatio: number;
}

// ========================================================================
// Helper: lerp
// ========================================================================
function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

// ========================================================================
// Component
// ========================================================================

export default memo(function FlowstateVisualization() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -9999, y: -9999, vx: 0, vy: 0 });
  const prevMouseRef = useRef({ x: -9999, y: -9999 });
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animId = 0;
    let w = 0;
    let h = 0;
    let dpr = 1;

    // ---- State ----
    const blobs: FluidBlob[] = [];
    const nodes: Node[] = [];
    const chartLines: ChartLine[] = [];

    // ---- Init ----
    function init(w: number, h: number) {
      // Blobs
      blobs.length = 0;
      for (let i = 0; i < FLUID_BLOBS; i++) {
        const p = PALETTE[i % PALETTE.length];
        const r = Math.min(w, h) * (0.25 + Math.random() * 0.4);
        blobs.push({
          x: Math.random() * w,
          y: Math.random() * h,
          radius: r,
          radiusBase: r,
          vx: (Math.random() - 0.5) * 0.8,
          vy: (Math.random() - 0.5) * 0.8,
          hue: p.h + (Math.random() - 0.5) * 15,
          saturation: p.s + (Math.random() - 0.5) * 8,
          lightness: p.l + (Math.random() - 0.5) * 6,
          alpha: 0.10 + Math.random() * 0.10,
          phase: Math.random() * Math.PI * 2,
        });
      }

      // Nodes (particles)
      nodes.length = 0;
      const metaIndices = new Set<number>();
      while (metaIndices.size < META_NODES) {
        metaIndices.add(Math.floor(Math.random() * PARTICLE_COUNT));
      }
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const p = PARTICLE_PALETTE[Math.floor(Math.random() * PARTICLE_PALETTE.length)];
        const isMeta = metaIndices.has(i);
        nodes.push({
          x, y,
          vx: 0, vy: 0,
          size: isMeta ? 3.5 + Math.random() * 2.5 : 1.5 + Math.random() * 2,
          alpha: isMeta ? 0.5 + Math.random() * 0.3 : 0.2 + Math.random() * 0.3,
          baseX: x,
          baseY: y,
          phase: Math.random() * Math.PI * 2,
          speed: 0.1 + Math.random() * 0.3,
          hue: p.h + (Math.random() - 0.5) * 8,
          sat: p.s + (Math.random() - 0.5) * 8,
          light: p.l + (Math.random() - 0.5) * 10,
          isMeta,
          metaSize: isMeta ? 1 : 0,
          targetX: x,
          targetY: y,
        });
      }

      // Chart lines
      chartLines.length = 0;
      for (let i = 0; i < CHART_LINES; i++) {
        const p = PALETTE[(i * 2 + 1) % PALETTE.length];
        chartLines.push({
          phase: (i / CHART_LINES) * Math.PI * 2,
          speed: 0.0003 + Math.random() * 0.0004,
          amplitude: 30 + Math.random() * 40,
          hue: p.h,
          sat: p.s,
          light: p.l + 15,
          baseYRatio: 0.25 + (i / (CHART_LINES - 1)) * 0.5,
        });
      }
    }

    // ---- Resize ----
    function resize() {
      dpr = devicePixelRatio || 1;
      w = window.innerWidth;
      h = window.innerHeight;
      canvas!.width = w * dpr;
      canvas!.height = h * dpr;
      canvas!.style.width = w + 'px';
      canvas!.style.height = h + 'px';
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      init(w, h);
    }
    resize();
    window.addEventListener('resize', resize);

    // ---- Mouse ----
    function onMouseMove(e: MouseEvent) {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
    }
    function onMouseLeave() {
      mouseRef.current.x = -9999;
      mouseRef.current.y = -9999;
    }
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseleave', onMouseLeave);

    // ---- Render ----
    function render(timestamp: number) {
      // Delta time (cap at 3 frames to avoid spiral on tab switch)
      const dtRaw = timeRef.current ? (timestamp - timeRef.current) / 16.667 : 1;
      const dt = clamp(dtRaw, 0.3, 3);
      timeRef.current = timestamp;

      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      // Mouse velocity for subtle motion blur effect
      const pmx = prevMouseRef.current.x;
      const pmy = prevMouseRef.current.y;
      mouseRef.current.vx = (mx - pmx) * 0.1;
      mouseRef.current.vy = (my - pmy) * 0.1;
      prevMouseRef.current.x = mx;
      prevMouseRef.current.y = my;

      const t = timestamp * 0.001;
      ctx!.fillStyle = 'rgba(10, 15, 13, 0.40)';  // semi-transparent dark green-black base
      ctx!.fillRect(0, 0, w, h);

      // ====================================================================
      // LAYER 1: Fluid Aurora Background
      // ====================================================================
      for (const blob of blobs) {
        // Complex Lissajous-like motion — amplified
        const driftX = Math.sin(t * 0.12 + blob.phase) * 0.5;
        const driftY = Math.cos(t * 0.10 + blob.phase * 1.3) * 0.5;
        blob.x += (blob.vx + driftX) * dt;
        blob.y += (blob.vy + driftY) * dt;
        // Soft boundary push (no hard bounce)
        const margin = blob.radius * 0.5;
        if (blob.x < -margin) blob.x = -margin;
        if (blob.x > w + margin) blob.x = w + margin;
        if (blob.y < -margin) blob.y = -margin;
        if (blob.y > h + margin) blob.y = h + margin;

        // Radius pulse — more dynamic
        const pulse = Math.sin(t * 0.20 + blob.phase * 2.5) * 0.10;
        const r = blob.radiusBase * (1 + pulse);

        // Subtle color drift
        blob.hue += Math.sin(t * 0.07 + blob.phase) * 0.06;
        blob.lightness += Math.sin(t * 0.06 + blob.phase * 1.5) * 0.03;

        const grad = ctx!.createRadialGradient(blob.x, blob.y, 0, blob.x, blob.y, r);
        const hCol = ((blob.hue % 360) + 360) % 360;
        const lCol = clamp(blob.lightness, 8, 50);
        grad.addColorStop(0, `hsla(${hCol}, ${blob.saturation}%, ${lCol + 10}%, ${blob.alpha * 1.2})`);
        grad.addColorStop(0.4, `hsla(${hCol}, ${blob.saturation}%, ${lCol}%, ${blob.alpha * 0.7})`);
        grad.addColorStop(0.75, `hsla(${hCol}, ${blob.saturation - 5}%, ${lCol - 5}%, ${blob.alpha * 0.3})`);
        grad.addColorStop(1, `hsla(${hCol}, ${blob.saturation}%, ${lCol}%, 0)`);

        ctx!.fillStyle = grad;
        ctx!.fillRect(0, 0, w, h);
      }

      // ====================================================================
      // LAYER 2: Chart Streams (financial data)
      // ====================================================================
      ctx!.save();
      // Clip the chart area to lower 70% for visual anchoring
      ctx!.beginPath();
      ctx!.rect(0, h * 0.15, w, h * 0.85);
      ctx!.clip();

      for (const cl of chartLines) {
        ctx!.beginPath();
        const baseY = h * cl.baseYRatio;
        const amp = cl.amplitude * (0.7 + 0.3 * Math.sin(t * 0.12 + cl.phase));

        for (let x = -20; x <= w + 20; x += 3) {
          const progress = (x + 20) / (w + 40);
          // Multi-frequency wave — faster + more aggressive
          const wave1 = Math.sin(x * 0.008 + t * cl.speed * 50 + cl.phase) * amp;
          const wave2 = Math.sin(x * 0.02 + t * cl.speed * 80 + cl.phase * 1.7) * amp * 0.5;
          const wave3 = Math.sin(x * 0.035 + t * cl.speed * 110 + cl.phase * 0.7) * amp * 0.25;
          const trend = progress * 55 + Math.sin(progress * Math.PI * 5 + t * 0.07) * 20;
          const y = baseY + wave1 + wave2 + wave3 - trend;

          if (x === -20) ctx!.moveTo(x, y);
          else ctx!.lineTo(x, y);
        }

        // Fading glow stroke
        const hueVal = ((cl.hue % 360) + 360) % 360;
        ctx!.strokeStyle = `hsla(${hueVal}, ${cl.sat}%, ${cl.light}%, 0.15)`;
        ctx!.lineWidth = 2;
        ctx!.shadowColor = `hsla(${hueVal}, ${cl.sat}%, ${cl.light}%, 0.10)`;
        ctx!.shadowBlur = 12;
        ctx!.stroke();

        // Subtle second line (trailing moving average)
        ctx!.shadowBlur = 0;
        ctx!.beginPath();
        for (let x = -20; x <= w + 20; x += 4) {
          const progress = (x + 20) / (w + 40);
          const wave1 = Math.sin(x * 0.007 + t * cl.speed * 40 + cl.phase + 0.5) * amp * 0.8;
          const wave2 = Math.sin(x * 0.015 + t * cl.speed * 60 + cl.phase * 1.3) * amp * 0.3;
          const trend = progress * 40 + Math.sin(progress * Math.PI * 4 + t * 0.05 + 1.5) * 15;
          const y = baseY + 18 + wave1 + wave2 - trend;

          if (x === -20) ctx!.moveTo(x, y);
          else ctx!.lineTo(x, y);
        }
        ctx!.strokeStyle = `hsla(${hueVal}, ${cl.sat}%, ${cl.light + 10}%, 0.08)`;
        ctx!.lineWidth = 1.2;
        ctx!.stroke();
      }
      ctx!.restore();

      // ====================================================================
      // LAYER 3: Nodes (capital particles) + connections
      // ====================================================================
      // Update nodes — more energetic
      const repDist = 200;
      for (const node of nodes) {
        // Target — wider, faster wander
        node.targetX = node.baseX + Math.sin(t * 0.15 + node.phase) * 90;
        node.targetY = node.baseY + Math.cos(t * 0.12 + node.phase * 1.3) * 75;

        // Base position wander — more lively
        node.baseX += Math.sin(t * 0.06 + node.phase * 2) * 0.15;
        node.baseY += Math.cos(t * 0.05 + node.phase * 1.7) * 0.15;
        node.baseX = clamp(node.baseX, 0, w);
        node.baseY = clamp(node.baseY, 0, h);

        // Mouse repulsion — stronger
        const dx = node.x - mx;
        const dy = node.y - my;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < repDist && dist > 1) {
          const force = ((repDist - dist) / repDist) * 3.0;
          node.vx += (dx / dist) * force;
          node.vy += (dy / dist) * force;
        }

        // Spring toward target — snappier
        const springStr = node.isMeta ? 0.008 : 0.014;
        node.vx += (node.targetX - node.x) * springStr;
        node.vy += (node.targetY - node.y) * springStr;

        // Damping
        node.vx *= 0.90;
        node.vy *= 0.90;

        // Apply velocity
        node.x += node.vx * dt;
        node.y += node.vy * dt;
      }

      // Draw connections
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < CONNECTION_DIST) {
            const tAlpha = (1 - dist / CONNECTION_DIST);
            const alpha = tAlpha * tAlpha * 0.22 * (a.alpha + b.alpha) * 0.5;
            ctx!.beginPath();
            ctx!.moveTo(a.x, a.y);
            ctx!.lineTo(b.x, b.y);
            ctx!.strokeStyle = `hsla(155, 20%, 60%, ${alpha})`;
            ctx!.lineWidth = a.isMeta || b.isMeta ? 0.8 : 0.4;
            ctx!.shadowBlur = 0;
            ctx!.stroke();
          }
        }
      }

      // Draw nodes with glow
      ctx!.shadowBlur = 0;
      for (const node of nodes) {
        const alphaBase = node.isMeta ? 0.7 : 0.35;
        const alpha = alphaBase * (0.5 + 0.5 * (0.5 + 0.5 * Math.sin(t * 0.6 + node.phase)));
        const glowSize = node.isMeta ? 12 : 6;

        // Outer glow
        const grad = ctx!.createRadialGradient(node.x, node.y, 0, node.x, node.y, node.size * 3);
        grad.addColorStop(0, `hsla(${node.hue}, ${node.sat}%, ${node.light}%, ${alpha * 0.3})`);
        grad.addColorStop(1, `hsla(${node.hue}, ${node.sat}%, ${node.light}%, 0)`);
        ctx!.fillStyle = grad;
        ctx!.beginPath();
        ctx!.arc(node.x, node.y, node.size * 3, 0, Math.PI * 2);
        ctx!.fill();

        // Core
        ctx!.shadowColor = `hsla(${node.hue}, ${node.sat}%, ${node.light}%, ${alpha * 0.4})`;
        ctx!.shadowBlur = glowSize;
        ctx!.beginPath();
        ctx!.arc(node.x, node.y, node.size, 0, Math.PI * 2);
        ctx!.fillStyle = `hsla(${node.hue}, ${node.sat}%, ${node.light + 10}%, ${alpha})`;
        ctx!.fill();
        ctx!.shadowBlur = 0;

        // Meta nodes: extra bright core
        if (node.isMeta) {
          ctx!.beginPath();
          ctx!.arc(node.x, node.y, node.size * 0.5, 0, Math.PI * 2);
          ctx!.fillStyle = `hsla(40, 15%, 85%, ${alpha * 0.6})`;
          ctx!.fill();
        }
      }
      // ====================================================================
      // LAYER 4: Deal-flow sparks (tiny bright specks that float upward)
      // ====================================================================
      const sparkCount = 25;
      for (let i = 0; i < sparkCount; i++) {
        const phase = (i / sparkCount) * Math.PI * 2;
        const sx = w * (0.5 + 0.45 * Math.sin(t * 0.04 + phase));
        const sy = h * (0.7 + 0.30 * Math.sin(t * 0.05 + phase * 1.5));
        const age = ((t * 0.08 + phase) % (Math.PI * 2)) / (Math.PI * 2);

        const alpha = Math.sin(age * Math.PI) * 0.5;
        const size = 1.5 + Math.sin(age * Math.PI) * 1.5;

        // Connection from spark to nearest node (visual "capital flow")
        let nearestNode: Node | null = null;
        let nearDist = Infinity;
        for (const node of nodes) {
          const d = Math.hypot(sx - node.x, sy - node.y);
          if (d < nearDist && d < 80) {
            nearDist = d;
            nearestNode = node;
          }
        }

        if (nearestNode && nearDist < 80) {
          const lineAlpha = (1 - nearDist / 80) * 0.15 * alpha;
          ctx!.beginPath();
          ctx!.moveTo(sx, sy);
          ctx!.lineTo(nearestNode.x, nearestNode.y);
          ctx!.strokeStyle = `hsla(160, 25%, 60%, ${lineAlpha})`;
          ctx!.lineWidth = 0.5;
          ctx!.stroke();
        }

        // Spark glow
        ctx!.shadowColor = `hsla(160, 25%, 70%, ${alpha * 0.3})`;
        ctx!.shadowBlur = 10;
        ctx!.beginPath();
        ctx!.arc(sx, sy, size, 0, Math.PI * 2);
        ctx!.fillStyle = `hsla(40, 15%, 85%, ${alpha})`;
        ctx!.fill();
        ctx!.shadowBlur = 0;
      }

      // ====================================================================
      // LAYER 5: Subtle vignette overlay
      // ====================================================================
      const vigGrad = ctx!.createRadialGradient(w * 0.5, h * 0.5, h * 0.3, w * 0.5, h * 0.5, h * 0.9);
      vigGrad.addColorStop(0, 'rgba(10, 15, 13, 0)');
      vigGrad.addColorStop(1, 'rgba(10, 15, 13, 0.6)');
      ctx!.fillStyle = vigGrad;
      ctx!.fillRect(0, 0, w, h);

      // Very subtle top-down gradient for atmosphere
      // Soft atmospheric gradient overlay
      const atmosGrad = ctx!.createLinearGradient(0, 0, 0, h * 0.5);
      atmosGrad.addColorStop(0, 'rgba(22, 42, 34, 0.30)');
      atmosGrad.addColorStop(0.4, 'rgba(22, 42, 34, 0.08)');
      atmosGrad.addColorStop(1, 'rgba(10, 15, 13, 0)');
      ctx!.fillStyle = atmosGrad;
      ctx!.fillRect(0, 0, w, h * 0.5);

      animId = requestAnimationFrame(render);
    }

    animId = requestAnimationFrame(render);

    // ---- Cleanup ----
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ pointerEvents: 'none' }}
      aria-hidden="true"
    />
  );
});