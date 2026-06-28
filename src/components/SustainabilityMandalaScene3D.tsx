import { useRef, useEffect, memo } from 'react';

/* ═══════════════════════════════════════════════════════════════
   SustainabilityMandalaScene3D — "The Emerald Aegis"
   
   A 3D sacred-geometry mandala combining:
   - RIGID GEOMETRIC RINGS (compliance = order, structure)
   - ORGANIC GROWTH PARTICLES (sustainability = life, renewal)
   - PULSING EMERALD CORE (the heart of responsible investing)
   
   6 concentric rings — triangle → 12-gon — each at a unique 3D tilt
   and rotation speed. Crystal nodes at vertices connected by energy
   beams. Cursor bends structure & triggers blooming particles.
   
   UNIQUE vs all other hero animations:
   - Sacred geometry / mandala (no one else has this)
   - Multi-ring spirograph effect in 3D
   - Dual rigid+organic visual language
   - Blooming leaf particles triggered by cursor
   ═══════════════════════════════════════════════════════════════ */

/* ── Types ── */
type V3 = [number, number, number];

interface RingDef {
  sides: number;        // 3,4,5,6,8,12
  radius: number;       // relative to canvas size
  tiltX: number;        // 3D tilt
  tiltY: number;
  speed: number;        // rotation speed
  phase: number;        // starting phase
  strokeColor: string;
  nodeColor: string;
  nodeSize: number;
  glowColor: string;
}

interface BloomParticle {
  x: number; y: number;
  vx: number; vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  hue: number;
  isLeaf: boolean;
}

interface EnergyPhoton {
  ringIdx: number;
  edgeFrom: number;
  progress: number;
  speed: number;
  size: number;
  alpha: number;
}

interface AmbientDust {
  x: number; y: number;
  vx: number; vy: number;
  size: number;
  alpha: number;
  phase: number;
}

interface CursorRipple {
  x: number; y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  life: number;
}

/* ── Ring definitions ── */
const RINGS: RingDef[] = [
  { sides: 3,  radius: 0.08, tiltX: 0.15, tiltY: 0.6,  speed: 0.55, phase: 0,    strokeColor: '#2D8A4E', nodeColor: '#4CAF6E', nodeSize: 6,  glowColor: '#2D8A4E' },
  { sides: 4,  radius: 0.14, tiltX: 0.9,  tiltY: 0.1,  speed: 0.38, phase: 0.5,  strokeColor: '#3A9D5E', nodeColor: '#5CBF7E', nodeSize: 5.5, glowColor: '#3A9D5E' },
  { sides: 5,  radius: 0.20, tiltX: 0.3,  tiltY: 0.75, speed: 0.45, phase: 1.0,  strokeColor: '#368A52', nodeColor: '#50B870', nodeSize: 5,  glowColor: '#368A52' },
  { sides: 6,  radius: 0.27, tiltX: 0.7,  tiltY: 0.35, speed: -0.32, phase: 1.8, strokeColor: '#40A868', nodeColor: '#64D088', nodeSize: 4.5, glowColor: '#40A868' },
  { sides: 8,  radius: 0.34, tiltX: 0.5,  tiltY: 0.55, speed: 0.28, phase: 2.4,  strokeColor: '#45B070', nodeColor: '#6AD890', nodeSize: 4,  glowColor: '#45B070' },
  { sides: 12, radius: 0.42, tiltX: 0.6,  tiltY: 0.4,  speed: -0.20, phase: 3.0, strokeColor: '#4AB878', nodeColor: '#70E098', nodeSize: 3.5, glowColor: '#4AB878' },
];

/* ── Math helpers ── */
function clamp(v: number, min: number, max: number) { return Math.max(min, Math.min(max, v)); }
function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }
function dist(x1: number, y1: number, x2: number, y2: number) {
  return Math.sqrt((x2-x1)*(x2-x1) + (y2-y1)*(y2-y1));
}

/* ── 3D helpers ── */
function rotateX(v: V3, a: number): V3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [v[0], v[1]*c - v[2]*s, v[1]*s + v[2]*c];
}
function rotateY(v: V3, a: number): V3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [v[0]*c + v[2]*s, v[1], -v[0]*s + v[2]*c];
}

function project(v: V3, cx: number, cy: number, fov: number): [number, number, number] {
  const s = fov / (fov + v[2]);
  return [cx + v[0]*s, cy - v[1]*s, s];
}

/* ═══════════════════════════════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════════════════════════════ */
export default memo(function SustainabilityMandalaScene3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: false });
  const bloomsRef = useRef<BloomParticle[]>([]);
  const ripplesRef = useRef<CursorRipple[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1, animId: number;
    let globalT = 0;

    /* ── State ── */
    const photons: EnergyPhoton[] = [];
    const dust: AmbientDust[] = [];
    const blooms: BloomParticle[] = bloomsRef.current;
    const ripples: CursorRipple[] = ripplesRef.current;
    
    // Bloom timers for nodes (triggers leaf bursts near cursor)
    const nodeBloomTimers: number[] = [];
    let lastBloomSpawn = 0;

    function resize() {
      const parent = canvas!.parentElement;
      if (!parent) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = parent.offsetWidth;
      h = parent.offsetHeight;
      canvas!.width = w * dpr;
      canvas!.height = h * dpr;
    }

    function init() {
      resize();
      photons.length = 0;
      dust.length = 0;
      blooms.length = 0;
      ripples.length = 0;
      nodeBloomTimers.length = 0;

      // Energy photons per ring edge
      for (let ri = 0; ri < RINGS.length; ri++) {
        const ring = RINGS[ri];
        const photonCount = ring.sides * 4;
        for (let i = 0; i < photonCount; i++) {
          photons.push({
            ringIdx: ri,
            edgeFrom: Math.floor(Math.random() * ring.sides),
            progress: Math.random(),
            speed: 0.006 + Math.random() * 0.018,
            size: 1 + Math.random() * 2,
            alpha: 0.3 + Math.random() * 0.5,
          });
        }
      }

      // Ambient dust
      for (let i = 0; i < 50; i++) {
        dust.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.2,
          vy: (Math.random() - 0.5) * 0.2,
          size: 0.5 + Math.random() * 2,
          alpha: 0.04 + Math.random() * 0.12,
          phase: Math.random() * Math.PI * 2,
        });
      }

      // Bloom timers
      for (let ri = 0; ri < RINGS.length; ri++) {
        for (let i = 0; i < RINGS[ri].sides; i++) {
          nodeBloomTimers.push(0);
        }
      }
    }

    init();
    window.addEventListener('resize', init);

    /* ── Mouse events ── */
    const onMove = (e: MouseEvent) => {
      const rect = canvas!.getBoundingClientRect();
      mouseRef.current.tx = (e.clientX - rect.left) / rect.width;
      mouseRef.current.ty = (e.clientY - rect.top) / rect.height;
      mouseRef.current.active = true;
    };
    const onLeave = () => {
      mouseRef.current.tx = 0.5;
      mouseRef.current.ty = 0.5;
      mouseRef.current.active = false;
    };
    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('mouseleave', onLeave);

    /* ── Bloom spawner ── */
    function spawnBloom(x: number, y: number, count: number, force: number) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.3 + Math.random() * force * 2;
        const isLeaf = Math.random() < 0.35;
        blooms.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: isLeaf ? 3 + Math.random() * 5 : 1 + Math.random() * 3,
          alpha: 0.5 + Math.random() * 0.4,
          life: 0,
          maxLife: 40 + Math.random() * 60,
          hue: 140 + Math.random() * 30,
          isLeaf,
        });
      }
      // Limit blooms
      while (blooms.length > 200) blooms.shift();
    }

    /* ── Render ── */
    function draw(timestamp: number) {
      globalT = timestamp * 0.001;

      // Smooth mouse
      const m = mouseRef.current;
      m.x += (m.tx - m.x) * 0.05;
      m.y += (m.ty - m.y) * 0.05;
      const mx = m.x;
      const my = m.y;

      const cx = w / 2;
      const cy = h / 2;
      const scale = Math.min(w, h);
      const fov = scale * 0.9;

      // Cursor influence
      const cursorScreenX = mx * w;
      const cursorScreenY = my * h;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      /* ═══════════════════════════════════════════
         LAYER 0: Background
         ═══════════════════════════════════════════ */
      // Deep green-black base
      ctx.fillStyle = 'rgba(10,16,13,0.35)';
      ctx.fillRect(0, 0, w, h);

      // Central emanation
      const bgGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, scale * 0.7);
      bgGlow.addColorStop(0, 'rgba(22,42,34,0.30)');
      bgGlow.addColorStop(0.25, 'rgba(22,42,34,0.15)');
      bgGlow.addColorStop(0.5, 'rgba(15,28,22,0.06)');
      bgGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, w, h);

      /* ═══════════════════════════════════════════
         LAYER 1: Ambient dust
         ═══════════════════════════════════════════ */
      for (const d of dust) {
        d.x += d.vx + Math.sin(globalT * 0.3 + d.phase) * 0.3;
        d.y += d.vy + Math.cos(globalT * 0.28 + d.phase) * 0.3;
        if (d.x < -20) d.x = w + 20;
        if (d.x > w + 20) d.x = -20;
        if (d.y < -20) d.y = h + 20;
        if (d.y > h + 20) d.y = -20;

        const pulse = Math.sin(globalT * 0.6 + d.phase) * 0.35 + 0.65;
        const a = d.alpha * pulse;
        
        // Green dust
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(45,138,78,${a * 0.6})`;
        ctx.fill();

        // Occasional beige specks
        if (d.phase % 3 < 0.3) {
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.size * 0.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(232,225,214,${a * 0.4})`;
          ctx.fill();
        }
      }

      /* ═══════════════════════════════════════════
         Compute ring projections
         ═══════════════════════════════════════════ */
      interface RingRender {
        def: RingDef;
        idx: number;
        nodes: { x: number; y: number; z: number; origAngle: number }[];
        avgDepth: number;
      }

      const ringRenders: RingRender[] = RINGS.map((ring, ri) => {
        const nodes: { x: number; y: number; z: number; origAngle: number }[] = [];
        const ringAngle = globalT * ring.speed + ring.phase;

        for (let i = 0; i < ring.sides; i++) {
          const angle = (i / ring.sides) * Math.PI * 2 + ringAngle;
          const r = ring.radius * scale;
          
          let p: V3 = [Math.cos(angle) * r, Math.sin(angle) * r, 0];
          
          // 3D tilt
          p = rotateX(p, ring.tiltX + (my - 0.5) * 0.25);
          p = rotateY(p, ring.tiltY + (mx - 0.5) * 0.25);
          p[2] += 100; // push into screen
          
          const proj = project(p, cx, cy, fov);
          nodes.push({ x: proj[0], y: proj[1], z: proj[2], origAngle: (i / ring.sides) * Math.PI * 2 });
        }

        const avgDepth = nodes.reduce((s, n) => s + n.z, 0) / nodes.length;
        return { def: ring, idx: ri, nodes, avgDepth };
      });

      // Sort back-to-front
      ringRenders.sort((a, b) => a.avgDepth - b.avgDepth);

      /* ═══════════════════════════════════════════
         LAYER 2: Ring connection beams (core→nodes, behind rings)
         ═══════════════════════════════════════════ */
      for (const rr of ringRenders) {
        const { def, nodes } = rr;
        const depthNorm = clamp(rr.avgDepth, 0.25, 1);

        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          const nextN = nodes[(i + 1) % nodes.length];
          
          // Edge beam
          const edgeAlpha = 0.04 + depthNorm * 0.06;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(nextN.x, nextN.y);
          ctx.strokeStyle = `rgba(45,138,78,${edgeAlpha})`;
          ctx.lineWidth = 1.2 * depthNorm;
          ctx.stroke();

          // Glow edge
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(nextN.x, nextN.y);
          ctx.strokeStyle = `rgba(100,200,140,${edgeAlpha * 0.5})`;
          ctx.lineWidth = 3 * depthNorm;
          ctx.shadowColor = `rgba(45,138,78,${edgeAlpha})`;
          ctx.shadowBlur = 6;
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
      }

      /* ═══════════════════════════════════════════
         LAYER 3: Rings (strokes)
         ═══════════════════════════════════════════ */
      for (const rr of ringRenders) {
        const { def, nodes } = rr;
        const depthNorm = clamp(rr.avgDepth, 0.25, 1);

        // Ring stroke
        ctx.beginPath();
        ctx.moveTo(nodes[0].x, nodes[0].y);
        for (let i = 1; i < nodes.length; i++) {
          ctx.lineTo(nodes[i].x, nodes[i].y);
        }
        ctx.closePath();

        // Outer glow
        ctx.strokeStyle = `rgba(45,138,78,${0.05 + depthNorm * 0.12})`;
        ctx.lineWidth = 4 * depthNorm;
        ctx.shadowColor = `rgba(45,138,78,${0.08 + depthNorm * 0.08})`;
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Main stroke
        ctx.strokeStyle = def.strokeColor.replace(')', `,${0.15 + depthNorm * 0.25})`).replace('rgb', 'rgba');
        if (def.strokeColor.startsWith('#')) {
          const r = parseInt(def.strokeColor.slice(1,3), 16);
          const g = parseInt(def.strokeColor.slice(3,5), 16);
          const b = parseInt(def.strokeColor.slice(5,7), 16);
          ctx.strokeStyle = `rgba(${r},${g},${b},${0.18 + depthNorm * 0.28})`;
        }
        ctx.lineWidth = 1.5 * depthNorm;
        ctx.setLineDash(def.sides <= 4 ? [4, 6] : def.sides <= 6 ? [3, 6] : [2, 5]);
        ctx.lineDashOffset = -globalT * 20 * (rr.idx + 1) * 0.5;
        ctx.stroke();
        ctx.setLineDash([]);

        // Bright inner trace
        ctx.strokeStyle = `rgba(100,220,150,${0.06 + depthNorm * 0.1})`;
        ctx.lineWidth = 0.6 * depthNorm;
        ctx.stroke();
      }

      /* ═══════════════════════════════════════════
         LAYER 4: Energy photons along ring edges
         ═══════════════════════════════════════════ */
      for (const ph of photons) {
        ph.progress += ph.speed;
        if (ph.progress > 1) {
          ph.progress = 0;
          ph.edgeFrom = Math.floor(Math.random() * RINGS[ph.ringIdx].sides);
        }

        const rr = ringRenders[ph.ringIdx];
        if (!rr) continue;
        const { nodes, def } = rr;
        const from = nodes[ph.edgeFrom];
        const to = nodes[(ph.edgeFrom + 1) % nodes.length];
        
        const t = ph.progress;
        const px = from.x + (to.x - from.x) * t;
        const py = from.y + (to.y - from.y) * t;

        const pulse = Math.sin(globalT * 1.5 + ph.progress * 10) * 0.3 + 0.7;
        const alpha = ph.alpha * pulse;

        // Photon glow
        const phGlow = ctx.createRadialGradient(px, py, 0, px, py, ph.size * 4 * pulse);
        phGlow.addColorStop(0, `rgba(100,255,160,${alpha * 0.6})`);
        phGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = phGlow;
        ctx.beginPath();
        ctx.arc(px, py, ph.size * 4 * pulse, 0, Math.PI * 2);
        ctx.fill();

        // Core
        ctx.beginPath();
        ctx.arc(px, py, ph.size * 0.7 * pulse, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200,255,220,${alpha})`;
        ctx.fill();
      }

      /* ═══════════════════════════════════════════
         LAYER 5: Nodes
         ═══════════════════════════════════════════ */
      let bloomNodeIdx = 0;
      for (const rr of ringRenders) {
        const { def, nodes } = rr;
        const depthNorm = clamp(rr.avgDepth, 0.25, 1);

        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          
          // Distance from cursor to this node
          const nodeDist = dist(n.x, n.y, cursorScreenX, cursorScreenY);
          const cursorInfluence = nodeDist < scale * 0.3 ? (1 - nodeDist / (scale * 0.3)) : 0;
          const pulse = Math.sin(globalT * 0.7 + i * 0.8 + rr.idx) * 0.25 + 0.75;
          const totalPulse = pulse + cursorInfluence * 0.6;
          const nodeR = def.nodeSize * totalPulse * depthNorm;

          // Node glow
          const glowSize = nodeR * 5 + cursorInfluence * nodeR * 8;
          const nGlow = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, glowSize);
          const glowAlpha = 0.15 + cursorInfluence * 0.25 + depthNorm * 0.1;
          nGlow.addColorStop(0, `rgba(70,220,110,${glowAlpha})`);
          nGlow.addColorStop(0.5, `rgba(35,140,60,${glowAlpha * 0.5})`);
          nGlow.addColorStop(1, 'transparent');
          ctx.fillStyle = nGlow;
          ctx.beginPath();
          ctx.arc(n.x, n.y, glowSize, 0, Math.PI * 2);
          ctx.fill();

          // Node body
          const bodyGrad = ctx.createRadialGradient(n.x - nodeR * 0.3, n.y - nodeR * 0.3, nodeR * 0.05, n.x, n.y, nodeR);
          bodyGrad.addColorStop(0, `rgba(220,255,235,${0.65 + cursorInfluence * 0.25})`);
          bodyGrad.addColorStop(0.3, `rgba(100,220,150,${0.5 + cursorInfluence * 0.2})`);
          bodyGrad.addColorStop(1, `rgba(30,120,55,${0.35 + cursorInfluence * 0.1})`);
          ctx.fillStyle = bodyGrad;
          ctx.beginPath();
          ctx.arc(n.x, n.y, nodeR, 0, Math.PI * 2);
          ctx.fill();

          // Specular
          ctx.beginPath();
          ctx.arc(n.x - nodeR * 0.3, n.y - nodeR * 0.35, nodeR * 0.28, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255,255,255,${0.4 + cursorInfluence * 0.3})`;
          ctx.fill();

          // Connection beam from node to center
          const beamAlpha = 0.03 + cursorInfluence * 0.06 + depthNorm * 0.03;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(n.x, n.y);
          ctx.strokeStyle = `rgba(45,138,78,${beamAlpha})`;
          ctx.lineWidth = 0.8 + cursorInfluence * 2;
          ctx.setLineDash([1, 6]);
          ctx.lineDashOffset = -globalT * 15;
          ctx.stroke();
          ctx.setLineDash([]);

          // Bloom trigger: cursor near node
          const timerIdx = bloomNodeIdx++;
          if (nodeBloomTimers[timerIdx] !== undefined && cursorInfluence > 0.25) {
            nodeBloomTimers[timerIdx] += 1;
            if (nodeBloomTimers[timerIdx] > 15 && globalT - lastBloomSpawn > 0.15) {
              spawnBloom(n.x, n.y, Math.floor(2 + cursorInfluence * 5), cursorInfluence);
              lastBloomSpawn = globalT;
              nodeBloomTimers[timerIdx] = 0;
            }
          } else if (nodeBloomTimers[timerIdx] !== undefined) {
            nodeBloomTimers[timerIdx] = Math.max(0, nodeBloomTimers[timerIdx] - 0.5);
          }
        }
      }

      /* ═══════════════════════════════════════════
         LAYER 6: Core — pulsing emerald sphere
         ═══════════════════════════════════════════ */
      const corePulse = Math.sin(globalT * 0.5) * 0.15 + 0.85;
      const coreR = scale * 0.025 * corePulse;
      const cursorDistFromCenter = dist(cx, cy, cursorScreenX, cursorScreenY);
      const coreGlowBoost = cursorDistFromCenter < scale * 0.15 ? (1 - cursorDistFromCenter / (scale * 0.15)) * 0.3 : 0;

      // Outer aura — massive
      const outerAura = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 18);
      outerAura.addColorStop(0, `rgba(45,180,80,${0.15 + coreGlowBoost})`);
      outerAura.addColorStop(0.15, `rgba(22,42,34,${0.10 + coreGlowBoost})`);
      outerAura.addColorStop(0.4, 'rgba(22,42,34,0.04)');
      outerAura.addColorStop(1, 'transparent');
      ctx.fillStyle = outerAura;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * 18, 0, Math.PI * 2);
      ctx.fill();

      // Mid glow
      const midGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 7);
      midGlow.addColorStop(0, `rgba(80,220,120,${0.22 + coreGlowBoost})`);
      midGlow.addColorStop(0.5, `rgba(30,140,55,${0.12 + coreGlowBoost})`);
      midGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = midGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * 7, 0, Math.PI * 2);
      ctx.fill();

      // Inner glow
      const innerGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 2.5);
      innerGlow.addColorStop(0, 'rgba(180,255,200,0.40)');
      innerGlow.addColorStop(0.5, 'rgba(60,200,100,0.20)');
      innerGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = innerGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Core body
      const coreGrad = ctx.createRadialGradient(cx - coreR * 0.3, cy - coreR * 0.3, 0, cx, cy, coreR);
      coreGrad.addColorStop(0, 'rgba(230,255,240,0.85)');
      coreGrad.addColorStop(0.2, 'rgba(150,240,180,0.6)');
      coreGrad.addColorStop(0.6, 'rgba(40,160,70,0.4)');
      coreGrad.addColorStop(1, 'rgba(20,80,35,0.25)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
      ctx.fill();

      // Brilliant center
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * 0.25, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fill();

      /* ═══════════════════════════════════════════
         LAYER 7: Bloom particles (leaf-like + energy)
         ═══════════════════════════════════════════ */
      for (let i = blooms.length - 1; i >= 0; i--) {
        const b = blooms[i];
        b.life++;
        b.x += b.vx;
        b.y += b.vy;
        b.vy -= 0.01; // gentle upward float
        b.alpha *= 0.985;
        b.vx *= 0.995;
        b.vy *= 0.995;

        const lifeRatio = 1 - b.life / b.maxLife;
        if (lifeRatio <= 0 || b.alpha < 0.01) {
          blooms.splice(i, 1);
          continue;
        }

        const alpha = b.alpha * lifeRatio;

        if (b.isLeaf) {
          // Draw leaf shape
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(globalT * 0.5 + i * 0.3);
          
          // Leaf body
          ctx.beginPath();
          ctx.ellipse(0, 0, b.size, b.size * 0.45, 0, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(60,180,90,${alpha * 0.7})`;
          ctx.fill();
          
          // Leaf vein
          ctx.beginPath();
          ctx.moveTo(-b.size * 0.8, 0);
          ctx.lineTo(b.size * 0.8, 0);
          ctx.strokeStyle = `rgba(30,120,50,${alpha * 0.5})`;
          ctx.lineWidth = 0.3;
          ctx.stroke();
          
          // Leaf glow
          const leafGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, b.size * 1.5);
          leafGlow.addColorStop(0, `rgba(100,255,150,${alpha * 0.3})`);
          leafGlow.addColorStop(1, 'transparent');
          ctx.fillStyle = leafGlow;
          ctx.beginPath();
          ctx.arc(0, 0, b.size * 1.5, 0, Math.PI * 2);
          ctx.fill();
          
          ctx.restore();
        } else {
          // Energy spark
          const sg = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.size * 2);
          sg.addColorStop(0, `rgba(150,255,180,${alpha})`);
          sg.addColorStop(0.5, `rgba(60,200,100,${alpha * 0.4})`);
          sg.addColorStop(1, 'transparent');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.size * 2, 0, Math.PI * 2);
          ctx.fill();

          ctx.beginPath();
          ctx.arc(b.x, b.y, b.size * 0.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(220,255,230,${alpha * 0.8})`;
          ctx.fill();
        }
      }

      /* ═══════════════════════════════════════════
         LAYER 8: Cursor ripples
         ═══════════════════════════════════════════ */
      if (m.active) {
        // Spawn ripples periodically
        if (ripples.length === 0 || globalT - (ripples[ripples.length - 1] as any)._lastSpawn > 0.08) {
          ripples.push({
            x: cursorScreenX,
            y: cursorScreenY,
            radius: 2,
            maxRadius: 30 + Math.random() * 25,
            alpha: 0.35,
            life: 0,
          });
          (ripples[ripples.length - 1] as any)._lastSpawn = globalT;
          while (ripples.length > 15) ripples.shift();
        }
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.life++;
        r.radius += 0.8;
        r.alpha *= 0.96;
        
        const lifeRatio = r.radius / r.maxRadius;
        if (lifeRatio >= 1 || r.alpha < 0.02) {
          ripples.splice(i, 1);
          continue;
        }

        const alpha = r.alpha * (1 - lifeRatio);
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(80,220,120,${alpha})`;
        ctx.lineWidth = 1.5 * (1 - lifeRatio);
        ctx.stroke();
      }

      /* ═══════════════════════════════════════════
         LAYER 9: Vignette + top blend
         ═══════════════════════════════════════════ */
      // Vignette
      const vig = ctx.createRadialGradient(cx, cy, scale * 0.4, cx, cy, scale * 0.85);
      vig.addColorStop(0, 'transparent');
      vig.addColorStop(1, 'rgba(10,15,13,0.60)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      // Top blend for green header
      const topBlend = ctx.createLinearGradient(0, 0, 0, h * 0.4);
      topBlend.addColorStop(0, 'rgba(22,42,34,0.65)');
      topBlend.addColorStop(0.3, 'rgba(22,42,34,0.20)');
      topBlend.addColorStop(1, 'transparent');
      ctx.fillStyle = topBlend;
      ctx.fillRect(0, 0, w, h * 0.4);

      animId = requestAnimationFrame(draw);
    }

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', init);
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full cursor-crosshair"
      aria-hidden="true"
    />
  );
});