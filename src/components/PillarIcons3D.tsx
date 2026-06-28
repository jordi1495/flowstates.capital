import { useRef, useEffect, memo } from 'react';

/* ═══════════════════════════════════════════════════════════════
   PillarIcons3D — Five large, vibrant, interactive 3D canvas icons
   
   I.   FINANCE       — Golden Coin Cascade (stack + orbiting coins)
   II.  NETWORK       — Constellation Mesh (12 interconnected nodes)
   III. LEGAL & TAX   — Balance Scale (pillar, beam, suspended pans)
   IV.  BUSINESS DEV  — Growth Rocket (chart + launching rocket)
   V.   STRATEGY      — Precision Target (3D crosshair + rotating rings)
   Each reacts to the 'active' prop with enhanced animation & glow.
   ═══════════════════════════════════════════════════════════════ */

/* ── Types ── */
type V3 = [number, number, number];

/* ── 3D math helpers ── */
function rotX(v: V3, a: number): V3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [v[0], v[1]*c - v[2]*s, v[1]*s + v[2]*c];
}
function rotY(v: V3, a: number): V3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [v[0]*c + v[2]*s, v[1], -v[0]*s + v[2]*c];
}
function rotZ(v: V3, a: number): V3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [v[0]*c - v[1]*s, v[0]*s + v[1]*c, v[2]];
}
function project(v: V3, cx: number, cy: number, fov: number): [number, number, number] {
  const s = fov / (fov + v[2]);
  return [cx + v[0]*s, cy - v[1]*s, s];
}

// Shared colors
const GOLD = { light: 'rgba(240,215,140,X)', mid: 'rgba(210,175,100,X)', dark: 'rgba(160,125,65,X)', glow: 'rgba(240,200,100,X)' };
const GREEN = { light: 'rgba(38,70,58,X)', mid: 'rgba(22,42,34,X)', dark: 'rgba(14,28,22,X)' };
const BLUE = { light: 'rgba(200,215,228,X)', mid: 'rgba(160,180,200,X)', dark: 'rgba(130,150,175,X)' };
const WARM = { light: 'rgba(245,238,228,X)', mid: 'rgba(232,225,214,X)', glow: 'rgba(250,240,225,X)' };

function rgba(base: string, alpha: number): string {
  return base.replace('X', alpha.toFixed(2));
}

/* ═══════════════════════════════════════════════════════════════
   I. FINANCE — Golden Coin Cascade
   Big, bright gold coin stack with orbiting coins & sparkles
   ═══════════════════════════════════════════════════════════════ */
export const FinanceIcon3D = memo(function FinanceIcon3D({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext('2d'); if (!ctx) return;
    let w = 0, h = 0, dpr = 1, rid = 0;
    const resize = () => {
      const p = c.parentElement; if (!p) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = p.offsetWidth; h = p.offsetHeight;
      c.width = w*dpr; c.height = h*dpr;
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(c);
    let t = 0;

    const draw = () => {
      t += active ? 0.028 : 0.016;
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.clearRect(0,0,w,h);
      const cx = w/2, cy = h*0.52, scl = Math.min(w,h)*0.44;

      // Ambient warm glow
      const ag = ctx.createRadialGradient(cx, cy-scl*0.1, 0, cx, cy, scl*1.35);
      ag.addColorStop(0, active ? rgba(GOLD.glow, 0.18) : rgba(GOLD.glow, 0.10));
      ag.addColorStop(0.5, rgba(GOLD.glow, 0.04));
      ag.addColorStop(1, 'transparent');
      ctx.fillStyle = ag;
      ctx.fillRect(0,0,w,h);

      // Coin stack
      const coins = 8;
      const stackH = scl * 0.6;
      const coinR = scl * 0.52;
      const tiltX = 0.5;
      const tiltY = 0.15;

      for (let i = coins-1; i >= 0; i--) {
        const yOff = -stackH/2 + (i/(coins-1))*stackH;
        const depth = i * 6;
        const center: V3 = [0, yOff, depth];
        const r1 = rotX(center, tiltX);
        const r2 = rotY(r1, tiltY + Math.sin(t*0.5)*0.06);
        r2[2] += 180;
        const proj = project(r2, cx, cy, scl*4);
        const edgeW = coinR * proj[2] * 0.9;
        const edgeH = coinR * 0.4 * proj[2];

        // Coin body (top face = ellipse)
        ctx.beginPath();
        ctx.ellipse(proj[0], proj[1] - edgeH*0.5, edgeW, edgeH*0.55, -0.05, 0, Math.PI*2);
        const goldBright = 0.5 + (i/coins)*0.1 + (active ? 0.12 : 0);
        const grad = ctx.createLinearGradient(proj[0]-edgeW, proj[1]-edgeH, proj[0]+edgeW, proj[1]+edgeH);
        grad.addColorStop(0, rgba(GOLD.dark, goldBright - 0.1));
        grad.addColorStop(0.25, rgba(GOLD.mid, goldBright + 0.05));
        grad.addColorStop(0.45, rgba(GOLD.light, goldBright + 0.2));
        grad.addColorStop(0.6, rgba(GOLD.mid, goldBright + 0.05));
        grad.addColorStop(1, rgba(GOLD.dark, goldBright - 0.08));
        ctx.fillStyle = grad;
        ctx.fill();

        // Rim
        ctx.beginPath();
        ctx.ellipse(proj[0], proj[1] + edgeH*0.3, edgeW, edgeH*0.5, -0.05, 0, Math.PI*2);
        ctx.fillStyle = rgba(GOLD.dark, 0.35 + (i/coins)*0.06);
        ctx.fill();

        // Specular
        const hlGrad = ctx.createRadialGradient(proj[0]-edgeW*0.2, proj[1]-edgeH*0.45, 0, proj[0], proj[1], edgeW);
        hlGrad.addColorStop(0, rgba(WARM.glow, 0.25));
        hlGrad.addColorStop(0.4, rgba(WARM.mid, 0.10));
        hlGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = hlGrad;
        ctx.beginPath();
        ctx.ellipse(proj[0], proj[1] - edgeH*0.5, edgeW, edgeH*0.55, -0.05, 0, Math.PI*2);
        ctx.fill();
      }

      // Orbiting coins — more, brighter
      for (let fi = 0; fi < 7; fi++) {
        const angle = t*0.7 + fi*0.9;
        const dist = scl*0.4 + Math.sin(t*0.5+fi)*scl*0.12;
        const fy = cy - scl*0.2 + Math.sin(t*0.7+fi*2)*scl*0.25;
        const fx = cx + Math.cos(angle)*dist;
        const fr = 4.5 + Math.abs(Math.sin(t+fi))*3.5;
        
        const fg = ctx.createRadialGradient(fx, fy, 0, fx, fy, fr*3);
        fg.addColorStop(0, rgba(GOLD.light, 0.45));
        fg.addColorStop(0.4, rgba(GOLD.mid, 0.20));
        fg.addColorStop(1, 'transparent');
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.arc(fx, fy, fr*3, 0, Math.PI*2); ctx.fill();
        
        ctx.beginPath(); ctx.arc(fx, fy, fr*0.7, 0, Math.PI*2);
        ctx.fillStyle = rgba(GOLD.light, 0.7); ctx.fill();
        ctx.strokeStyle = rgba(GOLD.dark, 0.35); ctx.lineWidth = 0.6; ctx.stroke();
      }

      // Star sparkles
      for (let si = 0; si < 6; si++) {
        const sa = t*1.2 + si*1.05;
        const sd = scl*0.25 + Math.sin(t*0.8+si)*scl*0.15;
        const sx = cx + Math.cos(sa)*sd;
        const sy = cy - scl*0.35 + Math.sin(sa*1.5)*sd*0.5;
        const pulse = Math.abs(Math.sin(t*3 + si));
        const sr = 1.5 + pulse*3.5;
        
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(sa);
        ctx.beginPath();
        for (let p = 0; p < 4; p++) {
          const pa = (p/4)*Math.PI*2;
          const r = p%2===0 ? sr : sr*0.35;
          const px = Math.cos(pa)*r;
          const py = Math.sin(pa)*r;
          p===0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = rgba(GOLD.glow, 0.5 + pulse*0.4);
        ctx.fill();
        ctx.restore();
      }

      rid = requestAnimationFrame(draw);
    };
    rid = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(rid); ro.disconnect(); };
  }, [active]);
  return <canvas ref={ref} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />;
});

/* ═══════════════════════════════════════════════════════════════
   II. NETWORK — Constellation Mesh
   A living, breathing web of 12 interconnected nodes.
   Nodes orbit in 3D space; connections form organically between
   nearby nodes. Data packets pulse along active connections.
   Central brilliant core. Striking, dynamic, unmistakable.
   ═══════════════════════════════════════════════════════════════ */
export const NetworkIcon3D = memo(function NetworkIcon3D({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext('2d'); if (!ctx) return;
    let w = 0, h = 0, dpr = 1, rid = 0;
    const resize = () => {
      const p = c.parentElement; if (!p) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = p.offsetWidth; h = p.offsetHeight;
      c.width = w*dpr; c.height = h*dpr;
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(c);
    let t = 0;

    // ── Fibonacci sphere: 12 evenly distributed nodes ──
    const NODE_COUNT = 12;
    const baseNodes: { pos: V3; orbitR: number; speed: number; phase: number; size: number }[] = [];
    for (let i = 0; i < NODE_COUNT; i++) {
      const phi = Math.acos(1 - 2 * (i + 0.5) / NODE_COUNT);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 1;
      baseNodes.push({
        pos: [Math.sin(phi)*Math.cos(theta)*r, Math.cos(phi)*r, Math.sin(phi)*Math.sin(theta)*r],
        orbitR: 0.06 + Math.random() * 0.08,
        speed: 0.3 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        size: 0.7 + Math.random() * 0.6,
      });
    }

    const draw = () => {
      t += active ? 0.028 : 0.016;
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.clearRect(0,0,w,h);
      const cx = w/2, cy = h*0.48, scl = Math.min(w,h)*0.42;

      // ── Ambient glow ──
      const ag = ctx.createRadialGradient(cx, cy, 0, cx, cy, scl*1.4);
      ag.addColorStop(0, active ? rgba(BLUE.light, 0.18) : rgba(BLUE.light, 0.09));
      ag.addColorStop(0.4, rgba(GREEN.mid, 0.06));
      ag.addColorStop(1, 'transparent');
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.arc(cx, cy, scl*1.4, 0, Math.PI*2); ctx.fill();

      // ── Global rotation ──
      const rotYAngle = t * 0.45;
      const rotXAngle = 0.2 + Math.sin(t * 0.18) * 0.08;

      // ── Project all nodes ──
      const pNodes: { x: number; y: number; d: number; idx: number }[] = [];
      for (let i = 0; i < NODE_COUNT; i++) {
        const bn = baseNodes[i];
        // Individual orbital motion
        const orbA = t * bn.speed + bn.phase;
        const orbX = Math.cos(orbA) * bn.orbitR;
        const orbY = Math.sin(orbA) * bn.orbitR * 0.6;
        const orbZ = Math.cos(orbA * 1.3) * bn.orbitR * 0.5;

        let v: V3 = [
          bn.pos[0] * scl * 0.50 + orbX * scl,
          bn.pos[1] * scl * 0.50 + orbY * scl,
          bn.pos[2] * scl * 0.50 + orbZ * scl,
        ];
        v = rotX(v, rotXAngle);
        v = rotY(v, rotYAngle);
        v[2] += scl * 1.3;
        const proj = project(v, cx, cy, scl*3);
        pNodes.push({ x: proj[0], y: proj[1], d: proj[2], idx: i });
      }

      // ── Draw connections between nearby nodes ──
      const connThreshold = scl * 0.55;
      const connections: [number, number, number][] = []; // [i, j, dist]
      for (let i = 0; i < NODE_COUNT; i++) {
        for (let j = i + 1; j < NODE_COUNT; j++) {
          const dx = pNodes[i].x - pNodes[j].x;
          const dy = pNodes[i].y - pNodes[j].y;
          const dist = Math.sqrt(dx*dx + dy*dy);
          if (dist < connThreshold) {
            connections.push([i, j, dist]);
          }
        }
      }

      // Draw connection lines
      for (const [i, j, dist] of connections) {
        const closeness = 1 - dist / connThreshold;
        const alpha = 0.04 + closeness * 0.14 + (active ? 0.05 : 0);
        const ni = pNodes[i], nj = pNodes[j];

        // Glow layer
        ctx.beginPath();
        ctx.moveTo(ni.x, ni.y);
        ctx.lineTo(nj.x, nj.y);
        ctx.strokeStyle = rgba(BLUE.light, alpha * 0.5);
        ctx.lineWidth = 2.5 + closeness * 3;
        ctx.stroke();

        // Core line
        ctx.beginPath();
        ctx.moveTo(ni.x, ni.y);
        ctx.lineTo(nj.x, nj.y);
        ctx.strokeStyle = rgba(WARM.glow, alpha);
        ctx.lineWidth = 0.8 + closeness * 1.2;
        ctx.stroke();
      }

      // ── Data packets on connections ──
      const packetConns = connections.filter((_, ci) => ci % 3 === 0); // every 3rd connection
      for (const [i, j, dist] of packetConns) {
        const ni = pNodes[i], nj = pNodes[j];
        const progress = ((t * 0.7 + i * 0.6 + j * 0.3) % 1);
        const px = ni.x + (nj.x - ni.x) * progress;
        const py = ni.y + (nj.y - ni.y) * progress;

        // Packet glow
        const pg = ctx.createRadialGradient(px, py, 0, px, py, 6);
        pg.addColorStop(0, rgba(WARM.glow, 0.5 + (active ? 0.2 : 0)));
        pg.addColorStop(0.4, rgba(BLUE.light, 0.2));
        pg.addColorStop(1, 'transparent');
        ctx.fillStyle = pg;
        ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI*2); ctx.fill();

        // Packet core
        ctx.beginPath(); ctx.arc(px, py, 2, 0, Math.PI*2);
        ctx.fillStyle = rgba(WARM.light, 0.7); ctx.fill();
      }

      // ── Node glows ──
      for (const pn of pNodes) {
        const pulse = Math.sin(t * 0.9 + pn.idx * 0.7) * 0.3 + 0.7;
        const nr = (3.5 + pn.d * 2.5) * pulse;

        const ng = ctx.createRadialGradient(pn.x, pn.y, 0, pn.x, pn.y, nr * 3.5);
        ng.addColorStop(0, rgba(BLUE.light, 0.2 + pn.d * 0.12 + (active ? 0.08 : 0)));
        ng.addColorStop(0.5, rgba(GREEN.mid, 0.08));
        ng.addColorStop(1, 'transparent');
        ctx.fillStyle = ng;
        ctx.beginPath(); ctx.arc(pn.x, pn.y, nr * 3.5, 0, Math.PI*2); ctx.fill();

        // Node ring
        ctx.beginPath(); ctx.arc(pn.x, pn.y, nr, 0, Math.PI*2);
        ctx.fillStyle = rgba(WARM.glow, 0.35 + pn.d * 0.25); ctx.fill();
        ctx.strokeStyle = rgba(BLUE.light, 0.3); ctx.lineWidth = 1; ctx.stroke();

        // Node dot
        ctx.beginPath(); ctx.arc(pn.x, pn.y, nr * 0.38, 0, Math.PI*2);
        ctx.fillStyle = rgba(WARM.light, 0.55 + pn.d * 0.3); ctx.fill();
      }

      // ── Central core ──
      const corePulse = Math.sin(t * 0.75) * 0.3 + 0.7;
      const coreR = scl * 0.12 * corePulse;

      const coreGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 3);
      coreGlow.addColorStop(0, rgba(WARM.glow, 0.4 + (active ? 0.2 : 0)));
      coreGlow.addColorStop(0.3, rgba(BLUE.light, 0.2));
      coreGlow.addColorStop(0.6, rgba(GREEN.mid, 0.08));
      coreGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = coreGlow;
      ctx.beginPath(); ctx.arc(cx, cy, coreR * 3, 0, Math.PI*2); ctx.fill();

      // Core ring
      ctx.beginPath(); ctx.arc(cx, cy, coreR, 0, Math.PI*2);
      ctx.fillStyle = rgba(WARM.glow, 0.45); ctx.fill();
      ctx.strokeStyle = rgba(BLUE.light, 0.4); ctx.lineWidth = 1.3; ctx.stroke();

      // Core brilliant dot
      ctx.beginPath(); ctx.arc(cx, cy, 2.8, 0, Math.PI*2);
      ctx.fillStyle = rgba(WARM.light, 0.75); ctx.fill();

      // ── Outer signal ring ──
      const sigPulse = Math.abs(Math.sin(t * 0.4));
      ctx.beginPath();
      ctx.arc(cx, cy, scl * 0.62 + sigPulse * scl * 0.06, 0, Math.PI*2);
      ctx.strokeStyle = rgba(BLUE.light, 0.08 + sigPulse * 0.04 + (active ? 0.03 : 0));
      ctx.lineWidth = 0.7;
      ctx.setLineDash([3, 9]);
      ctx.lineDashOffset = -t * 22;
      ctx.stroke();
      ctx.setLineDash([]);

      rid = requestAnimationFrame(draw);
    };
    rid = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(rid); ro.disconnect(); };
  }, [active]);
  return <canvas ref={ref} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />;
});

/* ═══════════════════════════════════════════════════════════════
   III. LEGAL & TAX — The Balance Scale
   Classical justice scale rendered in 3D.
   Central pillar rises from a solid base. A crossbeam pivots
   gently at the fulcrum. Two suspended pans hang from delicate
   chains. Protective rings orbit. Subtle document particles.
   Authoritative, measured, elegant.
   ═══════════════════════════════════════════════════════════════ */
export const LegalIcon3D = memo(function LegalIcon3D({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext('2d'); if (!ctx) return;
    let w = 0, h = 0, dpr = 1, rid = 0;
    const resize = () => {
      const p = c.parentElement; if (!p) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = p.offsetWidth; h = p.offsetHeight;
      c.width = w*dpr; c.height = h*dpr;
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(c);
    let t = 0;

    // ── Orbiting document particles ──
    const docParticles = Array.from({ length: 5 }, (_, i) => ({
      baseAngle: (i / 5) * Math.PI * 2,
      orbitR: 0.44 + (i % 2) * 0.08,
      phase: i * 1.2,
      size: 0.05 + Math.random() * 0.04,
    }));

    const draw = () => {
      t += active ? 0.025 : 0.014;
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.clearRect(0,0,w,h);
      const cx = w/2, cy = h*0.44, scl = Math.min(w,h)*0.44;

      // ── Ambient glow ──
      const ag = ctx.createRadialGradient(cx, cy - scl*0.05, 0, cx, cy, scl*1.35);
      ag.addColorStop(0, active ? rgba(BLUE.light, 0.12) : rgba(BLUE.light, 0.06));
      ag.addColorStop(0.5, rgba(GREEN.mid, 0.05));
      ag.addColorStop(1, 'transparent');
      ctx.fillStyle = ag;
      ctx.fillRect(0,0,w,h);

      // ── 3D rotation for the whole assembly ──
      const rotYAngle = 0.15 + Math.sin(t * 0.25) * 0.06;
      const rotXAngle = 0.08 + Math.cos(t * 0.2) * 0.04;

      // ── BASE / PEDESTAL ──
      const baseW = scl * 0.22;
      const baseH = scl * 0.09;
      const baseTop = cy + scl * 0.43;
      const baseX = cx - baseW/2;

      // Base block with 3D tilt
      const basePts: V3[] = [
        [baseX, baseTop, 0],
        [baseX + baseW, baseTop, 0],
        [baseX + baseW, baseTop + baseH, 0],
        [baseX, baseTop + baseH, 0],
      ];
      const baseProj = basePts.map(v => {
        let r = rotX(v, 0.05);
        r = rotY(r, 0.08);
        r[2] += scl * 1.5;
        return project(r, cx, cy, scl*3);
      });

      ctx.beginPath();
      ctx.moveTo(baseProj[0][0], baseProj[0][1]);
      for (let i = 1; i < 4; i++) ctx.lineTo(baseProj[i][0], baseProj[i][1]);
      ctx.closePath();
      const baseGrad = ctx.createLinearGradient(baseX, 0, baseX + baseW, 0);
      baseGrad.addColorStop(0, rgba(GREEN.dark, 0.25));
      baseGrad.addColorStop(0.3, rgba(GREEN.mid, 0.32));
      baseGrad.addColorStop(0.5, rgba(BLUE.light, 0.12));
      baseGrad.addColorStop(0.7, rgba(GREEN.mid, 0.30));
      baseGrad.addColorStop(1, rgba(GREEN.dark, 0.20));
      ctx.fillStyle = baseGrad;
      ctx.fill();
      ctx.strokeStyle = rgba(BLUE.mid, 0.20); ctx.lineWidth = 0.6; ctx.stroke();

      // Base step (upper, narrower)
      const stepW = scl * 0.13;
      const stepH = scl * 0.05;
      ctx.fillStyle = rgba(BLUE.light, 0.10);
      ctx.beginPath();
      ctx.roundRect(cx - stepW/2, baseTop - stepH, stepW, stepH, 2);
      ctx.fill();

      // ── PILLAR ──
      const pillarW = scl * 0.08;
      const pillarBottom = baseTop - 2;
      const pillarTop = cy - scl * 0.08;
      const pillarH = pillarBottom - pillarTop;

      // Pillar body
      const pGrad = ctx.createLinearGradient(cx - pillarW/2, 0, cx + pillarW/2, 0);
      pGrad.addColorStop(0, rgba(GREEN.dark, 0.25));
      pGrad.addColorStop(0.25, rgba(GREEN.mid, 0.35));
      pGrad.addColorStop(0.45, rgba(BLUE.light, 0.16));
      pGrad.addColorStop(0.55, rgba(GREEN.mid, 0.33));
      pGrad.addColorStop(0.8, rgba(GREEN.dark, 0.22));
      pGrad.addColorStop(1, rgba(GREEN.dark, 0.14));
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.roundRect(cx - pillarW/2, pillarTop, pillarW, pillarH, 2.5);
      ctx.fill();
      ctx.strokeStyle = rgba(BLUE.mid, 0.12); ctx.lineWidth = 0.5; ctx.stroke();

      // Fluting on pillar
      for (let i = 1; i <= 3; i++) {
        const lx = cx - pillarW/2 + (i/4)*pillarW;
        ctx.beginPath();
        ctx.moveTo(lx, pillarTop + pillarH * 0.2);
        ctx.lineTo(lx, pillarBottom - pillarH * 0.2);
        ctx.strokeStyle = rgba(BLUE.light, 0.06); ctx.lineWidth = 0.3; ctx.stroke();
      }

      // Capital (top of pillar)
      const capW = scl * 0.14;
      const capH = scl * 0.06;
      const capY = pillarTop - capH + 2;
      ctx.fillStyle = rgba(BLUE.light, 0.12);
      ctx.beginPath();
      ctx.roundRect(cx - capW/2, capY, capW, capH, 3);
      ctx.fill();
      ctx.strokeStyle = rgba(BLUE.mid, 0.15); ctx.lineWidth = 0.4; ctx.stroke();

      // ── FULCRUM ──
      const fulcrumY = capY - 2;
      ctx.beginPath();
      ctx.moveTo(cx - 5, fulcrumY);
      ctx.lineTo(cx, fulcrumY - 7);
      ctx.lineTo(cx + 5, fulcrumY);
      ctx.closePath();
      ctx.fillStyle = rgba(BLUE.light, 0.18); ctx.fill();
      ctx.strokeStyle = rgba(GREEN.mid, 0.25); ctx.lineWidth = 0.6; ctx.stroke();

      // ── BEAM ──
      const beamLen = scl * 0.36;
      const beamTilt = Math.sin(t * 0.45) * (active ? 0.09 : 0.05);
      const beamY = fulcrumY - 4;

      // Left & right beam endpoints (3D for subtle perspective)
      const beamLeft: V3 = [-beamLen, 0, 0];
      const beamRight: V3 = [beamLen, 0, 0];
      const beamCenter: V3 = [0, 0, 0];

      const transformBeam = (v: V3): V3 => {
        let r = rotZ(v, beamTilt);
        r = rotY(r, rotYAngle);
        r = rotX(r, rotXAngle);
        r[2] += scl * 1.5;
        return r;
      };

      const bcProj = project(transformBeam(beamCenter), cx, beamY, scl*3);
      const blProj = project(transformBeam(beamLeft), cx, beamY, scl*3);
      const brProj = project(transformBeam(beamRight), cx, beamY, scl*3);

      // Beam glow
      ctx.beginPath();
      ctx.moveTo(blProj[0], blProj[1]);
      ctx.lineTo(brProj[0], brProj[1]);
      ctx.strokeStyle = rgba(WARM.glow, 0.06); ctx.lineWidth = 6; ctx.stroke();

      // Beam main line
      ctx.beginPath();
      ctx.moveTo(blProj[0], blProj[1]);
      ctx.lineTo(brProj[0], brProj[1]);
      const beamAlpha = 0.18 + (active ? 0.08 : 0);
      ctx.strokeStyle = rgba(BLUE.light, beamAlpha); ctx.lineWidth = 2; ctx.stroke();

      // Beam caps
      for (const ep of [blProj, brProj]) {
        ctx.beginPath(); ctx.arc(ep[0], ep[1], 3.5, 0, Math.PI*2);
        ctx.fillStyle = rgba(BLUE.light, 0.22); ctx.fill();
        ctx.strokeStyle = rgba(GREEN.mid, 0.20); ctx.lineWidth = 0.7; ctx.stroke();
      }
      // ── CHAINS ──
      const chainLen = scl * 0.20;

      for (const ep of [blProj, brProj]) {
        const chainBotY = ep[1] + chainLen;
        // Draw chain as segmented dashed line
        ctx.beginPath();
        ctx.moveTo(ep[0], ep[1] + 3);
        ctx.lineTo(ep[0], chainBotY);
        ctx.strokeStyle = rgba(BLUE.light, 0.22); ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.lineDashOffset = t * 5;
        ctx.stroke();
        ctx.setLineDash([]);

        // Chain glow
        ctx.beginPath();
        ctx.moveTo(ep[0], ep[1] + 3);
        ctx.lineTo(ep[0], chainBotY);
        ctx.strokeStyle = rgba(WARM.glow, 0.06); ctx.lineWidth = 3;
        ctx.stroke();
      }

      // ── PANS (weighing platforms) ──
      for (const ep of [blProj, brProj]) {
        const panY = ep[1] + chainLen;
        const panRx = scl * 0.08;
        const panRy = scl * 0.04;
        // Pan dish (ellipse — 3D circle)
        ctx.beginPath();
        ctx.ellipse(ep[0], panY, panRx, panRy, -0.05, 0, Math.PI*2);
        const panGrad = ctx.createLinearGradient(ep[0]-panRx, panY-panRy, ep[0]+panRx, panY+panRy);
        panGrad.addColorStop(0, rgba(GREEN.dark, 0.18));
        panGrad.addColorStop(0.3, rgba(BLUE.light, 0.14));
        panGrad.addColorStop(0.5, rgba(WARM.glow, 0.10));
        panGrad.addColorStop(0.7, rgba(GREEN.mid, 0.14));
        panGrad.addColorStop(1, rgba(GREEN.dark, 0.12));
        ctx.fillStyle = panGrad;
        ctx.fill();
        ctx.strokeStyle = rgba(BLUE.mid, 0.25); ctx.lineWidth = 0.8; ctx.stroke();

        // Pan specular highlight
        const hlGrad = ctx.createRadialGradient(ep[0]-panRx*0.2, panY-panRy*0.4, 0, ep[0], panY, panRx);
        hlGrad.addColorStop(0, rgba(WARM.glow, 0.12));
        hlGrad.addColorStop(0.5, rgba(WARM.mid, 0.05));
        hlGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = hlGrad;
        ctx.beginPath();
        ctx.ellipse(ep[0], panY, panRx, panRy, -0.05, 0, Math.PI*2);
        ctx.fill();

        // Pan rim (bottom ellipse for depth)
        ctx.beginPath();
        ctx.ellipse(ep[0], panY + panRy*0.6, panRx, panRy*0.65, -0.05, 0, Math.PI*2);
        ctx.fillStyle = rgba(GREEN.dark, 0.12); ctx.fill();
      }

      // ── FULCRUM DOT ──
      const fulcrumGlow = ctx.createRadialGradient(bcProj[0], bcProj[1], 0, bcProj[0], bcProj[1], 8);
      fulcrumGlow.addColorStop(0, rgba(WARM.glow, 0.35 + (active ? 0.15 : 0)));
      fulcrumGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = fulcrumGlow;
      ctx.beginPath(); ctx.arc(bcProj[0], bcProj[1], 8, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(bcProj[0], bcProj[1], 2.5, 0, Math.PI*2);
      ctx.fillStyle = rgba(WARM.glow, 0.55); ctx.fill();

      // ── PROTECTIVE RINGS ──
      const ringDefs = [
        { r: scl * 0.32, tiltX: 0.35, tiltY: 0.2, a: 0.11, w: 1.0 },
        { r: scl * 0.44, tiltX: -0.3, tiltY: -0.25, a: 0.08, w: 0.8 },
        { r: scl * 0.56, tiltX: 0.5, tiltY: -0.1, a: 0.05, w: 0.6 },
      ];

      for (const ring of ringDefs) {
        const ra = ring.a + Math.sin(t * 0.35) * 0.02 + (active ? 0.04 : 0);
        ctx.beginPath();
        for (let i = 0; i <= 72; i++) {
          const angle = (i/72) * Math.PI * 2;
          let v: V3 = [Math.cos(angle)*ring.r, Math.sin(angle)*ring.r, 0];
          v = rotX(v, ring.tiltX + Math.sin(t*0.22)*0.04);
          v = rotY(v, ring.tiltY + Math.cos(t*0.28)*0.04);
          v[2] += scl*1.45;
          const proj = project(v, cx, cy, scl*3);
          if (i===0) ctx.moveTo(proj[0], proj[1]);
          else ctx.lineTo(proj[0], proj[1]);
        }
        ctx.closePath();
        ctx.strokeStyle = rgba(BLUE.light, ra);
        ctx.lineWidth = ring.w + (active ? 0.3 : 0);
        ctx.stroke();
        // Glow
        ctx.strokeStyle = rgba(WARM.glow, ra * 0.2);
        ctx.lineWidth = ring.w + 3;
        ctx.stroke();
      }

      // ── ORBITING DOCUMENT PARTICLES ──
      for (const doc of docParticles) {
        const angle = t * 0.38 + doc.baseAngle;
        const dist = doc.orbitR * scl;
        const osc = Math.sin(t * 0.55 + doc.phase) * scl * 0.04;

        const dx = cx + Math.cos(angle)*dist;
        const dy = cy + Math.sin(angle)*dist + osc;
        const docSz = doc.size * scl;
        const docAlpha = 0.16 + (active ? 0.06 : 0);

        // Document glow
        const dg = ctx.createRadialGradient(dx, dy, 0, dx, dy, docSz*3);
        dg.addColorStop(0, rgba(WARM.glow, docAlpha * 0.6));
        dg.addColorStop(1, 'transparent');
        ctx.fillStyle = dg;
        ctx.beginPath(); ctx.arc(dx, dy, docSz*3, 0, Math.PI*2); ctx.fill();

        // Document rect
        ctx.save();
        ctx.translate(dx, dy);
        ctx.rotate(angle * 0.6);
        ctx.fillStyle = rgba(WARM.light, docAlpha);
        ctx.fillRect(-docSz*2, -docSz*1.1, docSz*4, docSz*2.2);
        ctx.strokeStyle = rgba(BLUE.mid, docAlpha*0.5); ctx.lineWidth = 0.4;
        ctx.strokeRect(-docSz*2, -docSz*1.1, docSz*4, docSz*2.2);
        // Lines
        ctx.beginPath();
        ctx.moveTo(-docSz*1.2, -docSz*0.1); ctx.lineTo(docSz*1.2, -docSz*0.1);
        ctx.moveTo(-docSz*1.2, docSz*0.5); ctx.lineTo(docSz*0.4, docSz*0.5);
        ctx.strokeStyle = rgba(GREEN.mid, docAlpha*0.5); ctx.lineWidth = 0.35; ctx.stroke();
        ctx.restore();
      }

      // ── OUTER PULSING RING ──
      const outerPulse = Math.abs(Math.sin(t * 0.32));
      ctx.beginPath();
      ctx.arc(cx, cy, scl * (0.62 + outerPulse * 0.07), 0, Math.PI*2);
      ctx.strokeStyle = rgba(BLUE.light, 0.07 - outerPulse * 0.03 + (active ? 0.03 : 0));
      ctx.lineWidth = 0.6;
      ctx.setLineDash([2, 8]);
      ctx.lineDashOffset = -t * 16;
      ctx.stroke();
      ctx.setLineDash([]);

      rid = requestAnimationFrame(draw);
    };
    rid = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(rid); ro.disconnect(); };
  }, [active]);
  return <canvas ref={ref} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />;
});

/* ═══════════════════════════════════════════════════════════════
   IV. BUSINESS DEVELOPMENT — The Growth Rocket
   Dynamic bar chart with launching rocket & sparkles
   ═══════════════════════════════════════════════════════════════ */
export const BizDevIcon3D = memo(function BizDevIcon3D({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext('2d'); if (!ctx) return;
    let w = 0, h = 0, dpr = 1, rid = 0;
    const resize = () => {
      const p = c.parentElement; if (!p) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = p.offsetWidth; h = p.offsetHeight;
      c.width = w*dpr; c.height = h*dpr;
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(c);
    let t = 0;

    const bars = [
      { x: 0.08, h: 0.18, hue: 'green', phase: 0 },
      { x: 0.22, h: 0.32, hue: 'green', phase: 1.2 },
      { x: 0.36, h: 0.14, hue: 'blue', phase: 2.4 },
      { x: 0.50, h: 0.48, hue: 'green', phase: 3.6 },
      { x: 0.64, h: 0.28, hue: 'blue', phase: 4.8 },
      { x: 0.78, h: 0.62, hue: 'green', phase: 1.0 },
    ];

    const draw = () => {
      t += active ? 0.028 : 0.016;
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.clearRect(0,0,w,h);
      const cx = w/2, cy = h*0.54, scl = Math.min(w,h)*0.40;
      const ox = cx - scl*0.44;
      const oy = cy + scl*0.38;

      // Ambient
      const ag = ctx.createRadialGradient(cx, cy-scl*0.2, 0, cx, cy, scl*1.2);
      ag.addColorStop(0, active ? rgba(BLUE.light, 0.10) : rgba(BLUE.light, 0.05));
      ag.addColorStop(0.5, rgba(GREEN.mid, 0.04));
      ag.addColorStop(1, 'transparent');
      ctx.fillStyle = ag; ctx.fillRect(0,0,w,h);

      // Ground line
      ctx.beginPath();
      ctx.moveTo(ox-6, oy); ctx.lineTo(ox+scl*0.92, oy);
      ctx.strokeStyle = rgba(BLUE.mid, 0.18); ctx.lineWidth = 0.8; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ox-6, oy); ctx.lineTo(ox+scl*0.92, oy);
      ctx.strokeStyle = rgba(BLUE.light, 0.06); ctx.lineWidth = 4; ctx.stroke();

      // Bars
      for (const bar of bars) {
        const bx = ox + bar.x * scl*0.88;
        const bw = scl*0.07;
        const pulseH = bar.h + Math.sin(t*0.7+bar.phase)*0.05;
        const bh = scl * pulseH * 0.82;
        const by = oy - bh;
        const barPulse = Math.sin(t*0.6+bar.phase)*0.25+0.75;

        const bGrad = ctx.createLinearGradient(bx, by, bx, oy);
        if (bar.hue === 'green') {
          bGrad.addColorStop(0, rgba(GREEN.light, 0.3 + barPulse*0.15));
          bGrad.addColorStop(0.5, rgba(GREEN.mid, 0.25 + barPulse*0.1));
          bGrad.addColorStop(1, rgba(GREEN.dark, 0.15));
        } else {
          bGrad.addColorStop(0, rgba(BLUE.light, 0.3 + barPulse*0.15));
          bGrad.addColorStop(0.5, rgba(BLUE.mid, 0.25 + barPulse*0.1));
          bGrad.addColorStop(1, rgba(BLUE.dark, 0.15));
        }
        ctx.fillStyle = bGrad;
        ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 3); ctx.fill();
        ctx.strokeStyle = rgba(WARM.glow, 0.15); ctx.lineWidth = 0.5; ctx.stroke();

        // Top glow
        ctx.fillStyle = rgba(WARM.glow, 0.15 + barPulse*0.1);
        ctx.fillRect(bx+2, by-2, bw-4, 3);
      }

      // Rising trend line — brighter, animated dashes
      ctx.beginPath();
      for (let i = 0; i <= 22; i++) {
        const lx = ox + (i/22)*scl*0.9;
        const baseY = 0.14 + (i/22)*0.42 + Math.sin(i*0.5)*0.06;
        const ly = oy - baseY*scl*0.88 + Math.sin(t*0.4+i*0.3)*scl*0.025;
        if (i===0) ctx.moveTo(lx, ly);
        else ctx.lineTo(lx, ly);
      }
      ctx.strokeStyle = active ? rgba(GREEN.mid, 0.28) : rgba(GREEN.mid, 0.16);
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 4]);
      ctx.lineDashOffset = -t*20;
      ctx.stroke();
      ctx.setLineDash([]);

      // Rocket position
      const rx = ox + scl*0.9;
      const ry = oy - (0.14+0.42+0.06)*scl*0.88;
      const rocketAngle = -0.65;

      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(rocketAngle);

      // Rocket glow
      const rocketGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, scl*0.2);
      rocketGlow.addColorStop(0, rgba(WARM.glow, 0.12));
      rocketGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = rocketGlow;
      ctx.beginPath(); ctx.arc(0, 0, scl*0.2, 0, Math.PI*2); ctx.fill();

      // Rocket body
      const rbGrad = ctx.createLinearGradient(0, -scl*0.1, 0, scl*0.07);
      rbGrad.addColorStop(0, rgba(GREEN.mid, 0.45));
      rbGrad.addColorStop(0.4, rgba(BLUE.light, 0.25));
      rbGrad.addColorStop(1, rgba(GREEN.dark, 0.30));
      ctx.fillStyle = rbGrad;
      ctx.beginPath();
      ctx.moveTo(0, -scl*0.10);
      ctx.lineTo(scl*0.03, scl*0.05);
      ctx.lineTo(-scl*0.03, scl*0.05);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = rgba(BLUE.light, 0.3); ctx.lineWidth = 0.7; ctx.stroke();

      // Fins
      for (const fs of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(fs*scl*0.03, scl*0.03);
        ctx.lineTo(fs*scl*0.05, scl*0.07);
        ctx.lineTo(fs*scl*0.02, scl*0.05);
        ctx.closePath();
        ctx.fillStyle = rgba(GREEN.mid, 0.30); ctx.fill();
      }

      // Window
      ctx.beginPath(); ctx.arc(0, -scl*0.015, scl*0.025, 0, Math.PI*2);
      ctx.fillStyle = rgba(WARM.glow, 0.25); ctx.fill();
      ctx.strokeStyle = rgba(BLUE.light, 0.2); ctx.lineWidth = 0.5; ctx.stroke();

      // Flame
      const flameGrad = ctx.createLinearGradient(0, scl*0.04, 0, scl*0.14);
      flameGrad.addColorStop(0, rgba(WARM.glow, 0.35));
      flameGrad.addColorStop(0.3, rgba(GOLD.light, 0.22));
      flameGrad.addColorStop(0.7, rgba(GOLD.mid, 0.08));
      flameGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = flameGrad;
      ctx.beginPath();
      ctx.moveTo(-scl*0.018, scl*0.05);
      ctx.lineTo(0, scl*0.12 + Math.sin(t*4)*scl*0.03);
      ctx.lineTo(scl*0.018, scl*0.05);
      ctx.closePath();
      ctx.fill();

      ctx.restore();

      // Exhaust sparkles
      for (let si = 0; si < 14; si++) {
        const sx = rx + (Math.random()-0.5)*scl*0.2;
        const sy = ry + scl*0.06 + Math.random()*scl*0.18;
        const sparkPulse = Math.sin(t*2 + si*0.6)*0.5+0.5;
        const ss = ctx.createRadialGradient(sx, sy, 0, sx, sy, 2.5*sparkPulse);
        ss.addColorStop(0, rgba(GOLD.glow, 0.3*sparkPulse));
        ss.addColorStop(1, 'transparent');
        ctx.fillStyle = ss;
        ctx.beginPath(); ctx.arc(sx, sy, 2.5*sparkPulse, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(sx, sy, 1*sparkPulse, 0, Math.PI*2);
        ctx.fillStyle = rgba(WARM.glow, 0.4*sparkPulse); ctx.fill();
      }

      rid = requestAnimationFrame(draw);
    };
    rid = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(rid); ro.disconnect(); };
  }, [active]);
  return <canvas ref={ref} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />;
});

/* ═══════════════════════════════════════════════════════════════
   V. STRATEGY — The Precision Target
   Tilted 3D concentric rings, crosshair, orbiting markers
   ═══════════════════════════════════════════════════════════════ */
export const StrategyIcon3D = memo(function StrategyIcon3D({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext('2d'); if (!ctx) return;
    let w = 0, h = 0, dpr = 1, rid = 0;
    const resize = () => {
      const p = c.parentElement; if (!p) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = p.offsetWidth; h = p.offsetHeight;
      c.width = w*dpr; c.height = h*dpr;
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(c);
    let t = 0;

    const draw = () => {
      t += active ? 0.025 : 0.014;
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.clearRect(0,0,w,h);
      const cx = w/2, cy = h/2, scl = Math.min(w,h)*0.44;

      // Central glow
      const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, scl*0.9);
      cg.addColorStop(0, active ? rgba(BLUE.light, 0.12) : rgba(BLUE.light, 0.06));
      cg.addColorStop(0.5, rgba(GREEN.mid, 0.05));
      cg.addColorStop(1, 'transparent');
      ctx.fillStyle = cg; ctx.fillRect(0,0,w,h);

      // Tilted 3D concentric rings
      const tiltX = 0.45 + Math.sin(t*0.2)*0.04;
      const tiltY = 0.35 + Math.cos(t*0.25)*0.04;
      const rings = [
        { r: scl*0.10, w: 1.8, a: 0.22 },
        { r: scl*0.22, w: 1.4, a: 0.18 },
        { r: scl*0.34, w: 1.1, a: 0.14 },
        { r: scl*0.46, w: 0.8, a: 0.10 },
        { r: scl*0.58, w: 0.6, a: 0.06 },
      ];

      for (const ring of rings) {
        ctx.beginPath();
        const pts: [number,number][] = [];
        for (let i = 0; i <= 64; i++) {
          const angle = (i/64)*Math.PI*2;
          const v: V3 = [Math.cos(angle)*ring.r, Math.sin(angle)*ring.r, 0];
          const r1 = rotX(v, tiltX);
          const r2 = rotY(r1, tiltY);
          r2[2] += 150;
          const proj = project(r2, cx, cy, scl*3);
          pts.push([proj[0], proj[1]]);
        }
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.closePath();
        ctx.strokeStyle = rgba(GREEN.mid, ring.a + Math.sin(t*0.4)*0.04 + (active?0.05:0));
        ctx.lineWidth = ring.w + (active ? 0.4 : 0);
        ctx.stroke();
        // Outer glow trace
        ctx.strokeStyle = rgba(BLUE.light, (ring.a - 0.02));
        ctx.lineWidth = ring.w + 2;
        ctx.stroke();
      }

      // Bullseye — larger, brighter
      const bullGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, scl*0.08);
      bullGlow.addColorStop(0, rgba(GREEN.mid, 0.35));
      bullGlow.addColorStop(0.5, rgba(BLUE.mid, 0.15));
      bullGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = bullGlow;
      ctx.beginPath(); ctx.arc(cx, cy, scl*0.08, 0, Math.PI*2); ctx.fill();

      ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI*2);
      ctx.fillStyle = rgba(GREEN.mid, 0.5); ctx.fill();
      ctx.strokeStyle = rgba(BLUE.light, 0.35); ctx.lineWidth = 1; ctx.stroke();

      // Inner dot
      ctx.beginPath(); ctx.arc(cx, cy, 1.8, 0, Math.PI*2);
      ctx.fillStyle = rgba(WARM.glow, 0.6); ctx.fill();

      // Crosshairs — brighter, pulsing
      for (const angle of [0, Math.PI/2]) {
        const pulse = Math.sin(t*0.6 + angle)*0.3 + 0.7;
        const len = scl*0.58;
        const gap = scl*0.05;
        
        // Line from center outward
        ctx.beginPath();
        ctx.moveTo(cx+Math.cos(angle)*gap, cy+Math.sin(angle)*gap);
        ctx.lineTo(cx+Math.cos(angle)*len, cy+Math.sin(angle)*len);
        ctx.strokeStyle = rgba(GREEN.mid, 0.12*pulse + (active?0.06:0));
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 5]);
        ctx.lineDashOffset = -t*12;
        ctx.stroke();
        ctx.setLineDash([]);

        // Opposite direction
        ctx.beginPath();
        ctx.moveTo(cx-Math.cos(angle)*gap, cy-Math.sin(angle)*gap);
        ctx.lineTo(cx-Math.cos(angle)*len, cy-Math.sin(angle)*len);
        ctx.stroke();
      }

      // Orbiting precision markers — more, brighter
      for (let mi = 0; mi < 6; mi++) {
        const mAngle = t*0.5 + mi*Math.PI/3;
        const mDist = scl*0.44 + Math.sin(t*0.8+mi)*scl*0.08;
        const mx = cx + Math.cos(mAngle)*mDist;
        const my = cy + Math.sin(mAngle)*mDist;
        const mp = Math.sin(t*0.7+mi)*0.3+0.7;

        const mg = ctx.createRadialGradient(mx, my, 0, mx, my, 6*mp);
        mg.addColorStop(0, rgba(GREEN.mid, 0.25*mp));
        mg.addColorStop(1, 'transparent');
        ctx.fillStyle = mg;
        ctx.beginPath(); ctx.arc(mx, my, 6*mp, 0, Math.PI*2); ctx.fill();

        // Diamond shape marker
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(mAngle);
        ctx.beginPath();
        ctx.moveTo(0, -3*mp);
        ctx.lineTo(2*mp, 0);
        ctx.lineTo(0, 3*mp);
        ctx.lineTo(-2*mp, 0);
        ctx.closePath();
        ctx.fillStyle = rgba(BLUE.light, 0.35*mp); ctx.fill();
        ctx.strokeStyle = rgba(WARM.glow, 0.3*mp); ctx.lineWidth = 0.5; ctx.stroke();
        ctx.restore();
      }

      // Outer pulsing ring
      const prPulse = Math.abs(Math.sin(t*0.3));
      ctx.beginPath();
      ctx.arc(cx, cy, scl*(0.5 + prPulse*0.15), 0, Math.PI*2);
      ctx.strokeStyle = rgba(BLUE.light, 0.12 - prPulse*0.08);
      ctx.lineWidth = 0.8;
      ctx.setLineDash([2, 6]);
      ctx.lineDashOffset = t*15;
      ctx.stroke();
      ctx.setLineDash([]);

      rid = requestAnimationFrame(draw);
    };
    rid = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(rid); ro.disconnect(); };
  }, [active]);
  return <canvas ref={ref} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />;
});