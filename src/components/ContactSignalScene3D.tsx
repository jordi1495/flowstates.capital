import { useRef, useEffect, memo } from 'react';

// ═══════════════════════════════════════════════════════════════════════════
// ContactSignalScene3D — Signal Transmission Grid
//
// A 3D perspective field of glowing signal towers. The cursor acts as a
// "signal source": nearby towers activate, their beams intensify, and energy
// arcs leap between activated towers. Particles float upward like data packets.
//
// UNIQUE vs other hero animations:
//   - Not platonic solids (Team), not fluid blobs (Flowstate), not orbits
//   - Perspective grid of towers + cursor-driven arcs + data particles
// ═══════════════════════════════════════════════════════════════════════════

// ── 3D Math helpers ──
type V3 = [number, number, number];

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ── Configuration ──
const GRID_COLS = 16;
const GRID_ROWS = 10;
const TOWER_HEIGHT_BASE = 60;
const TOWER_WIDTH = 3;
const MAX_PARTICLES = 80;
const ARC_PARTICLES = 40;
const CURSOR_INFLUENCE = 260;

// ── Brand colors ──
const GREEN = [22, 42, 34] as const;       // #162A22
const BEIGE = [232, 225, 214] as const;    // #E8E1D6
const BLUE = [184, 200, 216] as const;     // #B8C8D8
const WHITE = [255, 255, 255] as const;

// ── Types ──
interface Tower {
  gridX: number;
  gridY: number;
  baseX: number;
  baseY: number;
  height: number;
  phase: number;
  pulseSpeed: number;
  activation: number;    // 0..1 driven by cursor proximity
  targetActivation: number;
}

interface FloatParticle {
  towerIdx: number;
  progress: number;      // 0 (bottom) → 1 (above tower)
  speed: number;
  driftX: number;
  size: number;
  alpha: number;
  hue: 'beige' | 'blue' | 'white';
}

interface ArcParticle {
  progress: number;
  speed: number;
  fromTower: number;
  toTower: number;
  size: number;
  alpha: number;
  arcOffset: number;
}

interface CursorTrail {
  x: number;
  y: number;
  life: number;
}

// ═══════════════════════════════════════════════════════════════════════════
// COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

export default memo(function ContactSignalScene3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const towersRef = useRef<Tower[]>([]);
  const floatParticlesRef = useRef<FloatParticle[]>([]);
  const arcParticlesRef = useRef<ArcParticle[]>([]);
  const cursorTrailsRef = useRef<CursorTrail[]>([]);
  const mouseRef = useRef({ x: -9999, y: -9999, tx: -9999, ty: -9999 });
  const initRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1;
    let animId = 0;
    let globalT = 0;

    function resize() {
      const parent = canvas!.parentElement;
      if (!parent) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = parent.offsetWidth;
      h = parent.offsetHeight;
      canvas!.width = w * dpr;
      canvas!.height = h * dpr;
    }

    function initScene() {
      resize();
      const towers: Tower[] = [];
      const gridW = w * 1.3;  // grid wider than viewport for edge coverage
      const gridH = h * 1.1;
      const cellW = gridW / (GRID_COLS - 1);
      const cellH = gridH / (GRID_ROWS - 1);
      const offsetX = (w - gridW) / 2;
      const offsetY = (h - gridH) / 2 - h * 0.05; // slight upward shift

      for (let row = 0; row < GRID_ROWS; row++) {
        for (let col = 0; col < GRID_COLS; col++) {
          const gridX = col / (GRID_COLS - 1); // 0..1
          const gridY = row / (GRID_ROWS - 1); // 0..1

          // Perspective distortion: towers in center are taller
          const distFromCenter = Math.sqrt(
            (gridX - 0.5) ** 2 + (gridY - 0.5) ** 2
          );
          const perspectiveFactor = 1 - distFromCenter * 0.5;
          const heightVar = 0.7 + Math.random() * 0.6;

          towers.push({
            gridX,
            gridY,
            baseX: offsetX + col * cellW,
            baseY: offsetY + row * cellH,
            height: TOWER_HEIGHT_BASE * perspectiveFactor * heightVar,
            phase: Math.random() * Math.PI * 2,
            pulseSpeed: 0.4 + Math.random() * 0.8,
            activation: 0,
            targetActivation: 0,
          });
        }
      }
      towersRef.current = towers;

      // Float particles
      const fps: FloatParticle[] = [];
      for (let i = 0; i < MAX_PARTICLES; i++) {
        fps.push({
          towerIdx: Math.floor(Math.random() * towers.length),
          progress: Math.random(),
          speed: 0.003 + Math.random() * 0.012,
          driftX: (Math.random() - 0.5) * 0.4,
          size: 0.8 + Math.random() * 2.2,
          alpha: 0.15 + Math.random() * 0.35,
          hue: (['beige', 'beige', 'blue', 'white'] as const)[Math.floor(Math.random() * 4)],
        });
      }
      floatParticlesRef.current = fps;

      // Arc particles
      const arcs: ArcParticle[] = [];
      for (let i = 0; i < ARC_PARTICLES; i++) {
        arcs.push({
          progress: Math.random(),
          speed: 0.005 + Math.random() * 0.015,
          fromTower: Math.floor(Math.random() * towers.length),
          toTower: Math.floor(Math.random() * towers.length),
          size: 0.5 + Math.random() * 1.5,
          alpha: 0,
          arcOffset: (Math.random() - 0.5) * 30,
        });
      }
      arcParticlesRef.current = arcs;
      cursorTrailsRef.current = [];
      initRef.current = true;
    }

    function render(timestamp: number) {
      globalT = timestamp * 0.001;

      // Smooth mouse tracking
      const rawMx = mouseRef.current.tx;
      const rawMy = mouseRef.current.ty;
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      if (rawMx > -5000) {
        mouseRef.current.x += (rawMx - mx) * 0.08;
        mouseRef.current.y += (rawMy - my) * 0.08;
      } else {
        // No mouse: gentle auto-drift
        mouseRef.current.x += (w * 0.5 + Math.sin(globalT * 0.2) * w * 0.3 - mx) * 0.02;
        mouseRef.current.y += (h * 0.45 + Math.cos(globalT * 0.25) * h * 0.15 - my) * 0.02;
      }

      const smoothMx = mx;
      const smoothMy = my;

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, w, h);

      const towers = towersRef.current;
      const fps = floatParticlesRef.current;
      const arcs = arcParticlesRef.current;
      const trails = cursorTrailsRef.current;

      // ── 1. BACKGROUND AMBIENT GLOW ──
      const bgGrad = ctx!.createRadialGradient(w * 0.5, h * 0.4, 0, w * 0.5, h * 0.4, Math.max(w, h) * 0.55);
      bgGrad.addColorStop(0, 'rgba(184,200,216,0.03)');
      bgGrad.addColorStop(0.5, 'rgba(232,225,214,0.015)');
      bgGrad.addColorStop(1, 'transparent');
      ctx!.fillStyle = bgGrad;
      ctx!.fillRect(0, 0, w, h);

      // ── 2. UPDATE TOWER ACTIVATIONS ──
      for (let i = 0; i < towers.length; i++) {
        const t = towers[i];
        // Distance from cursor to tower base
        const dx = smoothMx - t.baseX;
        const dy = smoothMy - t.baseY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (smoothMx > -5000 && dist < CURSOR_INFLUENCE) {
          const rawActivation = Math.pow(1 - dist / CURSOR_INFLUENCE, 2.5);
          t.targetActivation = rawActivation;
        } else {
          // Gentle ambient activation wave
          const waveActivation = 0.05 + 0.05 * Math.sin(globalT * 0.3 + t.phase);
          t.targetActivation = waveActivation;
        }

        // Smooth transition
        t.activation += (t.targetActivation - t.activation) * 0.06;
      }

      // ── 3. CURSOR TRAIL ──
      if (smoothMx > -5000) {
        trails.push({ x: smoothMx, y: smoothMy, life: 1 });
        if (trails.length > 30) trails.splice(0, trails.length - 30);
      }
      for (let i = trails.length - 1; i >= 0; i--) {
        trails[i].life -= 0.03;
        if (trails[i].life <= 0) { trails.splice(i, 1); continue; }

        const tLife = trails[i];
        const alpha = tLife.life * 0.06;
        const grad = ctx!.createRadialGradient(tLife.x, tLife.y, 0, tLife.x, tLife.y, tLife.life * 15);
        grad.addColorStop(0, `rgba(184,200,216,${alpha})`);
        grad.addColorStop(1, 'transparent');
        ctx!.fillStyle = grad;
        ctx!.beginPath();
        ctx!.arc(tLife.x, tLife.y, tLife.life * 15, 0, Math.PI * 2);
        ctx!.fill();
      }

      // ── 4. DRAW TOWERS ──
      // Sort towers by distance from cursor for glow layering
      const towerOrder = towers.map((t, i) => ({ t, i }));
      towerOrder.sort((a, b) => {
        const da = Math.hypot(smoothMx - a.t.baseX, smoothMy - a.t.baseY);
        const db = Math.hypot(smoothMx - b.t.baseX, smoothMy - b.t.baseY);
        return da - db; // closest drawn last (on top)
      });

      for (const { t } of towerOrder) {
        const act = t.activation;
        if (act < 0.01) continue; // skip invisible towers for perf

        const topY = t.baseY - t.height;
        const halfW = TOWER_WIDTH * (0.7 + act * 0.5);

        // ── Tower body ──
        // Subtle vertical gradient
        const bodyGrad = ctx!.createLinearGradient(t.baseX, t.baseY, t.baseX, topY);
        const bodyAlpha = 0.06 + act * 0.22;
        bodyGrad.addColorStop(0, `rgba(${BEIGE[0]},${BEIGE[1]},${BEIGE[2]},${bodyAlpha * 0.3})`);
        bodyGrad.addColorStop(0.5, `rgba(${BLUE[0]},${BLUE[1]},${BLUE[2]},${bodyAlpha * 0.6})`);
        bodyGrad.addColorStop(1, `rgba(${BEIGE[0]},${BEIGE[1]},${BEIGE[2]},${bodyAlpha})`);

        ctx!.fillStyle = bodyGrad;
        ctx!.beginPath();
        // Slightly tapered tower
        ctx!.moveTo(t.baseX - halfW * 0.8, t.baseY);
        ctx!.lineTo(t.baseX + halfW * 0.8, t.baseY);
        ctx!.lineTo(t.baseX + halfW, topY);
        ctx!.lineTo(t.baseX - halfW, topY);
        ctx!.closePath();
        ctx!.fill();

        // ── Tower edges (subtle lines) ──
        const edgeAlpha = 0.08 + act * 0.25;
        ctx!.strokeStyle = `rgba(${BLUE[0]},${BLUE[1]},${BLUE[2]},${edgeAlpha})`;
        ctx!.lineWidth = 0.5;
        ctx!.beginPath();
        ctx!.moveTo(t.baseX - halfW * 0.8, t.baseY);
        ctx!.lineTo(t.baseX - halfW, topY);
        ctx!.stroke();
        ctx!.beginPath();
        ctx!.moveTo(t.baseX + halfW * 0.8, t.baseY);
        ctx!.lineTo(t.baseX + halfW, topY);
        ctx!.stroke();

        // ── Glowing tip (signal beacon) ──
        if (act > 0.03) {
          const tipGlowR = 2 + act * 8;
          const tipAlpha = 0.2 + act * 0.6;
          const tipGlow = ctx!.createRadialGradient(t.baseX, topY, 0, t.baseX, topY, tipGlowR);
          tipGlow.addColorStop(0, `rgba(${WHITE[0]},${WHITE[1]},${WHITE[2]},${tipAlpha})`);
          tipGlow.addColorStop(0.3, `rgba(${BLUE[0]},${BLUE[1]},${BLUE[2]},${tipAlpha * 0.6})`);
          tipGlow.addColorStop(1, 'transparent');
          ctx!.fillStyle = tipGlow;
          ctx!.beginPath();
          ctx!.arc(t.baseX, topY, tipGlowR, 0, Math.PI * 2);
          ctx!.fill();

          // Core dot
          ctx!.beginPath();
          ctx!.arc(t.baseX, topY, 1 + act * 2, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(${WHITE[0]},${WHITE[1]},${WHITE[2]},${0.5 + act * 0.5})`;
          ctx!.fill();
        }

        // ── Vertical beam (light shaft above tower) ──
        if (act > 0.1) {
          const beamHeight = t.height * 0.8 * act;
          const beamTop = topY - beamHeight;
          const beamGrad = ctx!.createLinearGradient(t.baseX, topY, t.baseX, beamTop);
          const beamAlpha = act * 0.12;
          beamGrad.addColorStop(0, `rgba(${BLUE[0]},${BLUE[1]},${BLUE[2]},${beamAlpha})`);
          beamGrad.addColorStop(1, 'transparent');

          ctx!.fillStyle = beamGrad;
          ctx!.beginPath();
          ctx!.moveTo(t.baseX - halfW * 0.3, topY);
          ctx!.lineTo(t.baseX + halfW * 0.3, topY);
          ctx!.lineTo(t.baseX + 0.5, beamTop);
          ctx!.lineTo(t.baseX - 0.5, beamTop);
          ctx!.closePath();
          ctx!.fill();
        }
      }

      // ── 5. ENERGY ARCS between activated towers ──
      // Find highly activated towers near cursor
      const activeTowers = towers
        .map((t, i) => ({ ...t, idx: i }))
        .filter(t => t.activation > 0.15)
        .sort((a, b) => b.activation - a.activation)
        .slice(0, 15);

      for (let i = 0; i < activeTowers.length; i++) {
        for (let j = i + 1; j < activeTowers.length; j++) {
          const a = activeTowers[i];
          const b = activeTowers[j];
          const dist = Math.hypot(a.baseX - b.baseX, a.baseY - b.baseY);
          const maxArcDist = 300;

          if (dist < maxArcDist) {
            const arcStrength = (1 - dist / maxArcDist) * Math.min(a.activation, b.activation);
            const ax = a.baseX;
            const ay = a.baseY - a.height;
            const bx = b.baseX;
            const by = b.baseY - b.height;
            const midX = (ax + bx) / 2;
            const midY = Math.min(ay, by) - dist * 0.25;
            const arcAlpha = arcStrength * 0.25;

            // Main arc
            ctx!.beginPath();
            ctx!.moveTo(ax, ay);
            ctx!.quadraticCurveTo(midX, midY, bx, by);
            ctx!.strokeStyle = `rgba(${BLUE[0]},${BLUE[1]},${BLUE[2]},${arcAlpha})`;
            ctx!.lineWidth = 0.6 + arcStrength * 2;
            ctx!.setLineDash([2, 6]);
            ctx!.lineDashOffset = -globalT * 40;
            ctx!.stroke();
            ctx!.setLineDash([]);

            // Secondary thinner arc
            ctx!.beginPath();
            ctx!.moveTo(ax, ay);
            ctx!.quadraticCurveTo(midX, midY + 10, bx, by);
            ctx!.strokeStyle = `rgba(${BEIGE[0]},${BEIGE[1]},${BEIGE[2]},${arcAlpha * 0.6})`;
            ctx!.lineWidth = 0.3;
            ctx!.setLineDash([1, 10]);
            ctx!.lineDashOffset = -globalT * 60 + 10;
            ctx!.stroke();
            ctx!.setLineDash([]);
          }
        }
      }

      // ── 6. ARC TRAVEL PARTICLES ──
      for (const arc of arcs) {
        const fromT = towers[arc.fromTower];
        const toT = towers[arc.toTower];
        const avgAct = (fromT.activation + toT.activation) / 2;

        arc.progress += arc.speed;
        if (arc.progress > 1) {
          arc.progress = 0;
          // Reassign to new active towers
          if (activeTowers.length >= 2) {
            const ai = Math.floor(Math.random() * activeTowers.length);
            let bi = Math.floor(Math.random() * (activeTowers.length - 1));
            if (bi >= ai) bi++;
            arc.fromTower = activeTowers[ai].idx;
            arc.toTower = activeTowers[bi].idx;
          }
        }

        if (avgAct < 0.1) {
          arc.alpha += (0 - arc.alpha) * 0.1;
          if (arc.alpha < 0.01) continue;
        } else {
          arc.alpha += (0.15 + avgAct * 0.6 - arc.alpha) * 0.1;
        }

        const t = arc.progress;
        const ax = fromT.baseX;
        const ay = fromT.baseY - fromT.height;
        const bx = toT.baseX;
        const by = toT.baseY - toT.height;
        const midX = (ax + bx) / 2;
        const midY = Math.min(ay, by) - Math.hypot(ax - bx, ay - by) * 0.25 + arc.arcOffset;

        // Quadratic bezier
        const px = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * midX + t * t * bx;
        const py = (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * midY + t * t * by;

        if (px > -20 && px < w + 20 && py > -20 && py < h + 20 && arc.alpha > 0.01) {
          const pulse = Math.sin(globalT * 3 + arc.progress * 10) * 0.3 + 0.7;
          const glowGrad = ctx!.createRadialGradient(px, py, 0, px, py, arc.size * 4);
          glowGrad.addColorStop(0, `rgba(${BLUE[0]},${BLUE[1]},${BLUE[2]},${arc.alpha * pulse})`);
          glowGrad.addColorStop(1, 'transparent');
          ctx!.fillStyle = glowGrad;
          ctx!.beginPath();
          ctx!.arc(px, py, arc.size * 4, 0, Math.PI * 2);
          ctx!.fill();

          // Core
          ctx!.beginPath();
          ctx!.arc(px, py, arc.size, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(${WHITE[0]},${WHITE[1]},${WHITE[2]},${arc.alpha * pulse * 1.2})`;
          ctx!.fill();
        }
      }

      // ── 7. FLOATING DATA PARTICLES ──
      for (const fp of fps) {
        const t = towers[fp.towerIdx];
        fp.progress += fp.speed;
        if (fp.progress > 1.5) {
          fp.progress = 0;
          // Jump to a currently active tower
          if (activeTowers.length > 0) {
            fp.towerIdx = activeTowers[Math.floor(Math.random() * activeTowers.length)].idx;
          }
        }

        // Only visible near active towers
        const act = t.activation;
        if (act < 0.05 && fp.progress < 0.1) continue;

        const baseX = t.baseX + Math.sin(globalT * 0.5 + fp.progress * 8) * fp.driftX * 8;
        const baseY = t.baseY - t.height * fp.progress;
        const topY = t.baseY - t.height;

        const px = baseX;
        const py = lerp(baseY, topY - 40, fp.progress > 1 ? 1 : fp.progress);

        if (px > -10 && px < w + 10 && py > -10 && py < h + 10) {
          const alpha = fp.alpha * (fp.progress < 0.1 ? fp.progress / 0.1 : fp.progress > 1 ? (1.5 - fp.progress) / 0.5 : 1);
          const pulse = Math.sin(globalT * 1.5 + fp.progress * 6) * 0.3 + 0.7;

          const hueMap = { beige: BEIGE, blue: BLUE, white: WHITE };
          const [hr, hg, hb] = hueMap[fp.hue];
          const finalAlpha = alpha * pulse * (0.3 + act * 0.7);

          const pGlow = ctx!.createRadialGradient(px, py, 0, px, py, fp.size * 3);
          pGlow.addColorStop(0, `rgba(${hr},${hg},${hb},${finalAlpha})`);
          pGlow.addColorStop(1, 'transparent');
          ctx!.fillStyle = pGlow;
          ctx!.beginPath();
          ctx!.arc(px, py, fp.size * 3, 0, Math.PI * 2);
          ctx!.fill();

          // Core dot
          ctx!.beginPath();
          ctx!.arc(px, py, fp.size * 0.6, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(${WHITE[0]},${WHITE[1]},${WHITE[2]},${finalAlpha * 1.3})`;
          ctx!.fill();
        }
      }

      // ── 8. GROUND PLANE GLOW ──
      const groundGlow = ctx!.createLinearGradient(0, h * 0.7, 0, h);
      groundGlow.addColorStop(0, 'transparent');
      groundGlow.addColorStop(0.5, 'rgba(22,42,34,0.15)');
      groundGlow.addColorStop(1, 'rgba(22,42,34,0.4)');
      ctx!.fillStyle = groundGlow;
      ctx!.fillRect(0, h * 0.7, w, h * 0.3);

      // ── 9. VIGNETTE ──
      const vigGrad = ctx!.createRadialGradient(w * 0.5, h * 0.42, Math.max(w, h) * 0.25, w * 0.5, h * 0.42, Math.max(w, h) * 0.85);
      vigGrad.addColorStop(0, 'transparent');
      vigGrad.addColorStop(0.7, 'rgba(22,42,34,0.3)');
      vigGrad.addColorStop(1, 'rgba(22,42,34,0.65)');
      ctx!.fillStyle = vigGrad;
      ctx!.fillRect(0, 0, w, h);

      // ── 10. TOP GRADIENT FOR TEXT READABILITY ──
      const topBlend = ctx!.createLinearGradient(0, 0, 0, h * 0.6);
      topBlend.addColorStop(0, 'rgba(22,42,34,0.55)');
      topBlend.addColorStop(0.35, 'rgba(22,42,34,0.15)');
      topBlend.addColorStop(1, 'transparent');
      ctx!.fillStyle = topBlend;
      ctx!.fillRect(0, 0, w, h * 0.6);

      animId = requestAnimationFrame(render);
    }

    function handleMouseMove(e: MouseEvent) {
      const rect = canvas!.getBoundingClientRect();
      mouseRef.current.tx = e.clientX - rect.left;
      mouseRef.current.ty = e.clientY - rect.top;
    }
    function handleMouseLeave() {
      mouseRef.current.tx = -9999;
      mouseRef.current.ty = -9999;
    }

    initScene();
    window.addEventListener('resize', () => { resize(); });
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

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ cursor: 'none' }}
      aria-hidden="true"
    />
  );
});