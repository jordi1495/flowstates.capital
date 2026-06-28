import { useRef, useEffect, memo } from 'react';

/* ═══════════════════════════════════════════════════════════════
   NewsConstellationCanvas — "The Living Knowledge Web"
   
   A dynamic 3D neural network where glowing knowledge-nodes
   float across three depth planes. Connections constantly form
   and dissolve based on proximity, representing the living flow
   of information, news, and insights.
   
   UNIQUENESS vs existing hero animations:
   - No other hero features a self-reforming neural network
   - Three depth planes with true 3D parallax
   - Proximity-based edge formation that pulses over time
   - Cursor acts as a gravity well — attracts nodes & increases 
     connection density
   - Energy pulses continuously travel along active connections
   - Represents "information flow" — perfect for News & Insights
   ═══════════════════════════════════════════════════════════════ */

/* ── Types ── */
type V3 = [number, number, number];

interface KnowledgeNode {
  plane: number;       // 0 (near), 1 (mid), 2 (far)
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  z: number;
  size: number;
  hue: number;
  phase: number;
  driftAmpX: number;
  driftAmpY: number;
  driftFreqX: number;
  driftFreqY: number;
  pulseFreq: number;
  connections: number[]; // indices of connected nodes
  activePulse: number;   // 0-1, fades when cursor nearby
}

interface ConnectionParticle {
  fromIdx: number;
  toIdx: number;
  progress: number;
  speed: number;
  size: number;
  alpha: number;
  phase: number;
}

interface AmbientParticle {
  x: number;
  y: number;
  z: number;
  size: number;
  alpha: number;
  phase: number;
  vx: number;
  vy: number;
}

interface CursorGlow {
  x: number;
  y: number;
  life: number;
  size: number;
}

/* ── Constants ── */
const NODE_COUNT = 48;
const CONNECTION_PARTICLES = 100;
const AMBIENT_COUNT = 55;
const MAX_CURSOR_GLOWS = 28;
const CONNECTION_DISTANCE = 0.28;  // normalized threshold for edge formation

/* ── Math helpers ── */
function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }
function clamp(v: number, min: number, max: number) { return Math.max(min, Math.min(max, v)); }

/* ── 3D Projection ── */
function project3D(x: number, y: number, z: number, cx: number, cy: number, fov: number): [number, number, number] {
  const s = fov / (fov + z);
  return [cx + x * s, cy - y * s, s];
}

/* ═══════════════════════════════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════════════════════════════ */
export default memo(function NewsConstellationCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -9999, y: -9999, tx: -9999, ty: -9999 });
  const nodesRef = useRef<KnowledgeNode[]>([]);
  const connParticlesRef = useRef<ConnectionParticle[]>([]);
  const ambientRef = useRef<AmbientParticle[]>([]);
  const cursorGlowsRef = useRef<CursorGlow[]>([]);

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
      const maxDim = Math.max(w, h);
      const spreadX = maxDim * 0.55;
      const spreadY = maxDim * 0.45;
      const cx = w * 0.5;
      const cy = h * 0.35;

      // Create nodes distributed across 3 depth planes
      const nodes: KnowledgeNode[] = [];
      const planeDefs = [
        { z: 60,  sizeBase: 3.5, sizeRange: 2.5, count: 18, alpha: 1.0 },
        { z: 160, sizeBase: 2.8, sizeRange: 2.0, count: 16, alpha: 0.75 },
        { z: 280, sizeBase: 2.0, sizeRange: 1.5, count: 14, alpha: 0.5 },
      ];

      for (let p = 0; p < planeDefs.length; p++) {
        const def = planeDefs[p];
        for (let i = 0; i < def.count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const radius = Math.pow(Math.random(), 0.6) * spreadX; // bias toward center
          const baseX = Math.cos(angle) * radius;
          const baseY = Math.sin(angle) * radius * (spreadY / spreadX);
          
          nodes.push({
            plane: p,
            baseX,
            baseY,
            x: cx + baseX,
            y: cy + baseY,
            z: def.z + (Math.random() - 0.5) * 40,
            size: def.sizeBase + Math.random() * def.sizeRange,
            hue: 48 + Math.random() * 12, // warm gold 48-60 range, mapped later
            phase: Math.random() * Math.PI * 2,
            driftAmpX: 6 + Math.random() * 20,
            driftAmpY: 4 + Math.random() * 14,
            driftFreqX: 0.3 + Math.random() * 0.5,
            driftFreqY: 0.25 + Math.random() * 0.55,
            pulseFreq: 0.4 + Math.random() * 0.7,
            connections: [],
            activePulse: 0,
          });
        }
      }
      nodesRef.current = nodes;

      // Connection particles
      const cps: ConnectionParticle[] = [];
      for (let i = 0; i < CONNECTION_PARTICLES; i++) {
        cps.push({
          fromIdx: Math.floor(Math.random() * nodes.length),
          toIdx: Math.floor(Math.random() * nodes.length),
          progress: Math.random(),
          speed: 0.002 + Math.random() * 0.008,
          size: 0.7 + Math.random() * 2,
          alpha: 0.2 + Math.random() * 0.4,
          phase: Math.random() * Math.PI * 2,
        });
      }
      connParticlesRef.current = cps;

      // Ambient particles
      const ambient: AmbientParticle[] = [];
      for (let i = 0; i < AMBIENT_COUNT; i++) {
        ambient.push({
          x: (Math.random() - 0.5) * w * 1.5,
          y: (Math.random() - 0.5) * h * 1.3,
          z: 20 + Math.random() * 300,
          size: 0.4 + Math.random() * 2,
          alpha: 0.06 + Math.random() * 0.16,
          phase: Math.random() * Math.PI * 2,
          vx: (Math.random() - 0.5) * 0.18,
          vy: (Math.random() - 0.5) * 0.18,
        });
      }
      ambientRef.current = ambient;
      cursorGlowsRef.current = [];
    }

    function render(timestamp: number) {
      globalT = timestamp * 0.001;

      // Smooth mouse
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const tx = mouseRef.current.tx;
      const ty = mouseRef.current.ty;

      if (tx > -5000) {
        mouseRef.current.x += (tx - mx) * 0.05;
        mouseRef.current.y += (ty - my) * 0.05;
      } else {
        mouseRef.current.x += (w * 0.5 - mx) * 0.015;
        mouseRef.current.y += (h * 0.35 - my) * 0.015;
      }

      const smoothMX = mx;
      const smoothMY = my;
      const cursorActive = tx > -5000;

      const cx = w * 0.5;
      const cy = h * 0.35;
      const fov = Math.max(w, h) * 0.9;
      const maxDim = Math.max(w, h);

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, w, h);

      /* ═══════════════════════════════════════
         BACKGROUND: Deep radial wash
         ═══════════════════════════════════════ */
      const bgGrad = ctx!.createRadialGradient(cx, cy, 0, cx, cy, maxDim * 0.6);
      bgGrad.addColorStop(0, 'rgba(184,200,216,0.04)');
      bgGrad.addColorStop(0.35, 'rgba(26,50,38,0.06)');
      bgGrad.addColorStop(1, 'transparent');
      ctx!.fillStyle = bgGrad;
      ctx!.fillRect(0, 0, w, h);

      /* ═══════════════════════════════════════
         AMBIENT PARTICLES
         ═══════════════════════════════════════ */
      const ambient = ambientRef.current;
      for (const p of ambient) {
        p.x += p.vx + Math.sin(globalT * 0.25 + p.phase) * 0.15;
        p.y += p.vy + Math.cos(globalT * 0.22 + p.phase * 1.2) * 0.15;
        const spread = maxDim * 1.2;
        if (Math.abs(p.x - cx) > spread) p.x = cx + (Math.random() - 0.5) * spread * 0.8;
        if (Math.abs(p.y - cy) > spread) p.y = cy + (Math.random() - 0.5) * spread * 0.8;

        const [sx, sy, depth] = project3D(p.x - cx, p.y - cy, p.z, cx, cy, fov);
        if (sx > -20 && sx < w + 20 && sy > -20 && sy < h + 20) {
          const pulse = Math.sin(globalT * 0.6 + p.phase) * 0.25 + 0.75;
          const alpha = p.alpha * depth * pulse;
          
          // Glow
          const g = ctx!.createRadialGradient(sx, sy, 0, sx, sy, p.size * 3 * depth);
          g.addColorStop(0, `rgba(232,225,214,${alpha * 0.7})`);
          g.addColorStop(1, 'transparent');
          ctx!.fillStyle = g;
          ctx!.beginPath();
          ctx!.arc(sx, sy, p.size * 3 * depth, 0, Math.PI * 2);
          ctx!.fill();

          // Core
          ctx!.beginPath();
          ctx!.arc(sx, sy, p.size * 0.5 * depth, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(255,255,255,${alpha * 0.8})`;
          ctx!.fill();
        }
      }

      /* ═══════════════════════════════════════
         UPDATE NODES: drift + cursor gravity
         ═══════════════════════════════════════ */
      const nodes = nodesRef.current;
      const connectionThreshold = CONNECTION_DISTANCE * maxDim * (0.85 + Math.sin(globalT * 0.15) * 0.15);

      for (const node of nodes) {
        // Drift
        const dx = Math.sin(globalT * node.driftFreqX + node.phase) * node.driftAmpX;
        const dy = Math.cos(globalT * node.driftFreqY + node.phase * 1.3) * node.driftAmpY;
        
        let tx = cx + node.baseX + dx;
        let ty = cy + node.baseY + dy;

        // Cursor gravity
        if (cursorActive && smoothMX > -5000) {
          const cdx = smoothMX - tx;
          const cdy = smoothMY - ty;
          const cdist = Math.sqrt(cdx * cdx + cdy * cdy);
          const influenceR = maxDim * 0.4;
          
          if (cdist < influenceR && cdist > 0.5) {
            const force = Math.pow(1 - cdist / influenceR, 2.5) * 0.5;
            tx += cdx * force;
            ty += cdy * force;
            node.activePulse = Math.max(node.activePulse, force * 0.8);
          }
        }

        // Smooth position
        node.x += (tx - node.x) * 0.08;
        node.y += (ty - node.y) * 0.08;
        node.activePulse *= 0.92; // fade
      }

      /* ═══════════════════════════════════════
         COMPUTE CONNECTIONS (proximity-based)
         ═══════════════════════════════════════ */
      for (const node of nodes) {
        node.connections = [];
      }

      // Only connect nodes on the same or adjacent planes
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          if (Math.abs(a.plane - b.plane) > 1) continue;

          const distance = Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
          
          // Connection threshold is slightly larger when cursor is nearby both
          let threshold = connectionThreshold;
          if (cursorActive && smoothMX > -5000) {
            const distA = Math.sqrt((smoothMX - a.x) ** 2 + (smoothMY - a.y) ** 2);
            const distB = Math.sqrt((smoothMX - b.x) ** 2 + (smoothMY - b.y) ** 2);
            const cursorInfluence = clamp(1 - Math.max(distA, distB) / (maxDim * 0.5), 0, 1);
            threshold *= 1 + cursorInfluence * 0.8;
          }

          // Extra randomness for organic reforming
          const randMod = 1 + Math.sin(globalT * 0.4 + i * 0.7 + j * 1.1) * 0.15;

          if (distance < threshold * randMod) {
            a.connections.push(j);
            b.connections.push(i);
          }
        }
      }

      /* ═══════════════════════════════════════
         DRAW CONNECTIONS (edges)
         ═══════════════════════════════════════ */
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const [ax, ay, aDepth] = project3D(a.x - cx, a.y - cy, a.z, cx, cy, fov);

        for (const j of a.connections) {
          if (j < i) continue; // draw each edge once
          const b = nodes[j];
          const [bx, by, bDepth] = project3D(b.x - cx, b.y - cy, b.z, cx, cy, fov);

          const avgDepth = (aDepth + bDepth) / 2;
          const alpha = 0.08 + avgDepth * 0.12;

          // Outer glow connection
          ctx!.beginPath();
          ctx!.moveTo(ax, ay);
          ctx!.lineTo(bx, by);
          ctx!.strokeStyle = `rgba(184,200,216,${alpha * 0.5})`;
          ctx!.lineWidth = 0.8 * avgDepth;
          ctx!.stroke();

          // Inner core connection
          ctx!.beginPath();
          ctx!.moveTo(ax, ay);
          ctx!.lineTo(bx, by);
          ctx!.strokeStyle = `rgba(232,225,214,${alpha})`;
          ctx!.lineWidth = 0.3 * avgDepth;
          ctx!.stroke();
        }
      }

      /* ═══════════════════════════════════════
         DRAW CONNECTION PARTICLES
         ═══════════════════════════════════════ */
      const cps = connParticlesRef.current;
      for (const cp of cps) {
        cp.progress += cp.speed;
        if (cp.progress > 1) {
          cp.progress = 0;
          // Reassign to a valid connection if possible
          const fn = nodes[cp.fromIdx];
          if (fn.connections.length > 0) {
            const randConn = fn.connections[Math.floor(Math.random() * fn.connections.length)];
            cp.toIdx = randConn;
          } else {
            cp.toIdx = Math.floor(Math.random() * nodes.length);
          }
        }

        const a = nodes[cp.fromIdx];
        const b = nodes[cp.toIdx];
        const t = cp.progress;
        const px = lerp(a.x, b.x, t);
        const py = lerp(a.y, b.y, t);
        const pz = lerp(a.z, b.z, t);

        const [sx, sy, depth] = project3D(px - cx, py - cy, pz, cx, cy, fov);
        if (sx > -10 && sx < w + 10 && sy > -10 && sy < h + 10) {
          const pulse = Math.sin(globalT * 1.5 + cp.phase) * 0.3 + 0.7;
          const alpha = cp.alpha * depth * pulse;

          const g = ctx!.createRadialGradient(sx, sy, 0, sx, sy, cp.size * 3 * depth);
          g.addColorStop(0, `rgba(232,225,214,${alpha * 0.7})`);
          g.addColorStop(0.4, `rgba(184,200,216,${alpha * 0.4})`);
          g.addColorStop(1, 'transparent');
          ctx!.fillStyle = g;
          ctx!.beginPath();
          ctx!.arc(sx, sy, cp.size * 3 * depth, 0, Math.PI * 2);
          ctx!.fill();

          ctx!.beginPath();
          ctx!.arc(sx, sy, cp.size * 0.5 * depth, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(255,255,255,${alpha})`;
          ctx!.fill();
        }
      }

      /* ═══════════════════════════════════════
         DRAW NODES (sorted by depth)
         ═══════════════════════════════════════ */
      const projectedNodes = nodes.map(node => {
        const [sx, sy, depth] = project3D(node.x - cx, node.y - cy, node.z, cx, cy, fov);
        return { node, sx, sy, depth };
      });
      projectedNodes.sort((a, b) => a.depth - b.depth);

      for (const { node, sx, sy, depth } of projectedNodes) {
        if (sx < -30 || sx > w + 30 || sy < -30 || sy > h + 30) continue;

        const basePulse = Math.sin(globalT * node.pulseFreq + node.phase) * 0.25 + 0.75;
        const totalPulse = basePulse + node.activePulse * 0.4;
        const r = node.size * totalPulse * depth;

        // Determine color: cream vs blue based on plane
        const isCream = node.plane === 0 || (node.plane === 1 && node.hue > 53);
        const nodeColor = isCream ? '232,225,214' : '184,200,216';
        const glowAlpha = (0.2 + node.activePulse * 0.25) * depth;

        // Outer glow
        const og = ctx!.createRadialGradient(sx, sy, r * 0.4, sx, sy, r * 5 + node.activePulse * r * 6);
        og.addColorStop(0, `rgba(${nodeColor},${glowAlpha})`);
        og.addColorStop(0.5, `rgba(${nodeColor},${glowAlpha * 0.4})`);
        og.addColorStop(1, 'transparent');
        ctx!.fillStyle = og;
        ctx!.beginPath();
        ctx!.arc(sx, sy, r * 5 + node.activePulse * r * 6, 0, Math.PI * 2);
        ctx!.fill();

        // Mid glow
        const mg = ctx!.createRadialGradient(sx, sy, r * 0.2, sx, sy, r * 2.5);
        mg.addColorStop(0, `rgba(255,255,255,${0.25 * depth + node.activePulse * 0.2})`);
        mg.addColorStop(0.5, `rgba(${nodeColor},${0.3 * depth})`);
        mg.addColorStop(1, 'transparent');
        ctx!.fillStyle = mg;
        ctx!.beginPath();
        ctx!.arc(sx, sy, r * 2.5, 0, Math.PI * 2);
        ctx!.fill();

        // Core body
        const bodyGrad = ctx!.createRadialGradient(sx - r * 0.25, sy - r * 0.25, r * 0.05, sx, sy, r);
        bodyGrad.addColorStop(0, `rgba(255,255,255,${0.7 * depth})`);
        bodyGrad.addColorStop(0.4, `rgba(${nodeColor},${0.5 * depth})`);
        bodyGrad.addColorStop(1, `rgba(${nodeColor},${0.15 * depth})`);
        ctx!.fillStyle = bodyGrad;
        ctx!.beginPath();
        ctx!.arc(sx, sy, r, 0, Math.PI * 2);
        ctx!.fill();

        // Specular highlight
        ctx!.beginPath();
        ctx!.arc(sx - r * 0.3, sy - r * 0.3, r * 0.28, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(255,255,255,${0.45 * depth})`;
        ctx!.fill();

        // Connection count halo indicator (subtle ring when node has many connections)
        const connCount = node.connections.length;
        if (connCount >= 2) {
          const ringAlpha = Math.min(connCount / 6, 1) * 0.18 * depth;
          ctx!.beginPath();
          ctx!.arc(sx, sy, r * 1.8, 0, Math.PI * 2);
          ctx!.strokeStyle = `rgba(184,200,216,${ringAlpha})`;
          ctx!.lineWidth = 0.5;
          ctx!.setLineDash([1.5, 3]);
          ctx!.lineDashOffset = -globalT * 15;
          ctx!.stroke();
          ctx!.setLineDash([]);
        }
      }

      /* ═══════════════════════════════════════
         CURSOR GLOW TRAIL
         ═══════════════════════════════════════ */
      const glows = cursorGlowsRef.current;
      if (cursorActive && smoothMX > -5000) {
        glows.push({ x: smoothMX, y: smoothMY, life: 1, size: 1.5 + Math.random() * 2.5 });
        if (glows.length > MAX_CURSOR_GLOWS) glows.splice(0, glows.length - MAX_CURSOR_GLOWS);
      }

      for (let i = glows.length - 1; i >= 0; i--) {
        const cg = glows[i];
        cg.life -= 0.02;
        if (cg.life <= 0) { glows.splice(i, 1); continue; }
        const ca = cg.life * 0.1;
        const tg = ctx!.createRadialGradient(cg.x, cg.y, 0, cg.x, cg.y, cg.size * cg.life * 4);
        tg.addColorStop(0, `rgba(232,225,214,${ca})`);
        tg.addColorStop(1, 'transparent');
        ctx!.fillStyle = tg;
        ctx!.beginPath();
        ctx!.arc(cg.x, cg.y, cg.size * cg.life * 4, 0, Math.PI * 2);
        ctx!.fill();
      }

      /* ═══════════════════════════════════════
         CURSOR RIPPLES (circular waves)
         ═══════════════════════════════════════ */
      if (cursorActive && smoothMX > -5000) {
        const ripplePhase = globalT * 2;
        for (let ring = 0; ring < 3; ring++) {
          const ringT = (ripplePhase % 3 + ring) / 3;
          const ringR = ringT * maxDim * 0.5;
          const ringAlpha = (1 - ringT) * 0.06;

          ctx!.beginPath();
          ctx!.arc(smoothMX, smoothMY, ringR, 0, Math.PI * 2);
          ctx!.strokeStyle = `rgba(232,225,214,${ringAlpha})`;
          ctx!.lineWidth = 1.5;
          ctx!.stroke();
        }
      }

      /* ═══════════════════════════════════════
         VIGNETTE
         ═══════════════════════════════════════ */
      const vigGrad = ctx!.createRadialGradient(cx, cy, maxDim * 0.3, cx, cy, maxDim * 0.85);
      vigGrad.addColorStop(0, 'transparent');
      vigGrad.addColorStop(1, 'rgba(22,42,34,0.55)');
      ctx!.fillStyle = vigGrad;
      ctx!.fillRect(0, 0, w, h);

      // Top gradient blend for text readability
      const topBlend = ctx!.createLinearGradient(0, 0, 0, h * 0.5);
      topBlend.addColorStop(0, 'rgba(22,42,34,0.50)');
      topBlend.addColorStop(0.3, 'rgba(22,42,34,0.1)');
      topBlend.addColorStop(1, 'transparent');
      ctx!.fillStyle = topBlend;
      ctx!.fillRect(0, 0, w, h * 0.5);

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