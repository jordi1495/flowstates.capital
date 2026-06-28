import { useRef, useEffect, memo } from 'react';

/* ═══════════════════════════════════════════════════════════════
   GovernanceIcon3D — 3D animated weighing scales (weegschaal)
   
   Heldere, dramatische weegschaal met sterk kantelende balk,
   gouden kettingen, glanzende schalen, en veel bewegende deeltjes.
   Perfect gecentreerd en goed zichtbaar op lichte achtergrond.
   ═══════════════════════════════════════════════════════════════ */

type V3 = [number, number, number];

function rotX(v: V3, a: number): V3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c];
}
function rotY(v: V3, a: number): V3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
}
function rotZ(v: V3, a: number): V3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
}
function rotZAt(v: V3, cx: number, cy: number, a: number): V3 {
  const dx = v[0] - cx, dy = v[1] - cy;
  const c = Math.cos(a), s = Math.sin(a);
  return [cx + dx * c - dy * s, cy + dx * s + dy * c, v[2]];
}
function project(v: V3, cx: number, cy: number, fov: number): [number, number, number] {
  const s = fov / (fov + v[2]);
  return [cx + v[0] * s, cy - v[1] * s, s];
}

const C = {
  greenDeep: [22, 42, 34] as const,
  greenMid: [30, 60, 48] as const,
  greenBright: [50, 100, 70] as const,
  greenGlow: [80, 160, 110] as const,
  blueMid: [170, 195, 215] as const,
  blueLight: [210, 228, 240] as const,
  warm: [232, 225, 214] as const,
  warmBright: [250, 242, 232] as const,
  gold: [210, 175, 110] as const,
  goldBright: [245, 215, 150] as const,
  goldLight: [255, 235, 190] as const,
  bronze: [180, 140, 90] as const,
  bronzeDark: [130, 100, 60] as const,
  white: [255, 255, 255] as const,
};

function rgba(c: readonly [number, number, number], alpha: number): string {
  return `rgba(${c[0]},${c[1]},${c[2]},${Math.min(1, Math.max(0, alpha)).toFixed(3)})`;
}

const PILLAR_TOP = 0.46;
const PILLAR_BOTTOM = -0.64;
const PILLAR_HALF_W = 0.07;
const PILLAR_HALF_D = 0.05;
const BASE_TOP = PILLAR_BOTTOM;
const BASE_BOTTOM = -0.80;
const BASE_HALF_W = 0.19;
const BASE_HALF_D = 0.11;
const STEP_HALF_W = 0.25;
const STEP_HALF_D = 0.14;
const STEP_BOTTOM = -0.86;
const BEAM_HALF_LEN = 0.52;
const BEAM_THICKNESS = 0.035;
const BEAM_HALF_D = 0.07;
const CHAIN_LENGTH = 0.42;
const PAN_RADIUS = 0.16;
const PAN_DEPTH = 0.06;
const FULCRUM_H = 0.06;

function pillarEdges(): [V3, V3][] {
  const t = PILLAR_TOP, b = PILLAR_BOTTOM;
  const hw = PILLAR_HALF_W, hd = PILLAR_HALF_D;
  const c: V3[] = [
    [-hw, t, hd], [hw, t, hd], [hw, b, hd], [-hw, b, hd],
    [-hw, t, -hd], [hw, t, -hd], [hw, b, -hd], [-hw, b, -hd],
  ];
  return [
    [c[0], c[1]], [c[1], c[2]], [c[2], c[3]], [c[3], c[0]],
    [c[4], c[5]], [c[5], c[6]], [c[6], c[7]], [c[7], c[4]],
    [c[0], c[4]], [c[1], c[5]], [c[2], c[6]], [c[3], c[7]],
  ];
}

function baseEdges(): [V3, V3][] {
  const t = BASE_TOP, b = BASE_BOTTOM;
  const hw = BASE_HALF_W, hd = BASE_HALF_D;
  const c: V3[] = [
    [-hw, t, hd], [hw, t, hd], [hw, b, hd], [-hw, b, hd],
    [-hw, t, -hd], [hw, t, -hd], [hw, b, -hd], [-hw, b, -hd],
  ];
  return [
    [c[0], c[1]], [c[1], c[2]], [c[2], c[3]], [c[3], c[0]],
    [c[4], c[5]], [c[5], c[6]], [c[6], c[7]], [c[7], c[4]],
    [c[0], c[4]], [c[1], c[5]], [c[2], c[6]], [c[3], c[7]],
  ];
}

function stepEdges(): [V3, V3][] {
  const t = BASE_BOTTOM, b = STEP_BOTTOM;
  const hw = STEP_HALF_W, hd = STEP_HALF_D;
  const c: V3[] = [
    [-hw, t, hd], [hw, t, hd], [hw, b, hd], [-hw, b, hd],
    [-hw, t, -hd], [hw, t, -hd], [hw, b, -hd], [-hw, b, -hd],
  ];
  return [
    [c[0], c[1]], [c[1], c[2]], [c[2], c[3]], [c[3], c[0]],
    [c[4], c[5]], [c[5], c[6]], [c[6], c[7]], [c[7], c[4]],
    [c[0], c[4]], [c[1], c[5]], [c[2], c[6]], [c[3], c[7]],
  ];
}

function beamCorners(beamAngle: number): V3[] {
  const hl = BEAM_HALF_LEN, bt = BEAM_THICKNESS, hd = BEAM_HALF_D;
  const y = PILLAR_TOP;
  const raw: V3[] = [
    [-hl, y + bt / 2, hd], [hl, y + bt / 2, hd],
    [hl, y - bt / 2, hd], [-hl, y - bt / 2, hd],
    [-hl, y + bt / 2, -hd], [hl, y + bt / 2, -hd],
    [hl, y - bt / 2, -hd], [-hl, y - bt / 2, -hd],
  ];
  return raw.map(v => rotZAt(v, 0, y, beamAngle));
}

function beamEndpoints(beamAngle: number): [V3, V3] {
  const y = PILLAR_TOP;
  return [rotZAt([-BEAM_HALF_LEN, y, 0], 0, y, beamAngle), rotZAt([BEAM_HALF_LEN, y, 0], 0, y, beamAngle)];
}

interface ChainStrand { attachTop: V3; attachBot: V3; }

function chainStrands(beamEnd: V3, panCenter: V3): ChainStrand[] {
  const strands: ChainStrand[] = [];
  for (let i = -1; i <= 1; i++) {
    const zOff = i * BEAM_HALF_D * 0.75;
    strands.push({
      attachTop: [beamEnd[0], beamEnd[1], zOff],
      attachBot: [panCenter[0] + i * PAN_RADIUS * 0.35, panCenter[1] + PAN_DEPTH * 0.5, panCenter[2] + zOff],
    });
  }
  return strands;
}

function panRimPoints(center: V3, radius: number, count: number): V3[] {
  const pts: V3[] = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    pts.push([center[0] + Math.cos(a) * radius, center[1], center[2] + Math.sin(a) * radius]);
  }
  return pts;
}

function fulcrumTri(): V3[] {
  const y = PILLAR_TOP;
  return [
    [0, y + FULCRUM_H, 0],
    [-0.05, y - 0.01, 0.035], [0.05, y - 0.01, 0.035],
    [0, y + FULCRUM_H, 0],
    [0.05, y - 0.01, 0.035], [0, y - 0.01, -0.045],
    [0, y + FULCRUM_H, 0],
    [0, y - 0.01, -0.045], [-0.05, y - 0.01, 0.035],
  ];
}

const GovernanceIcon3D = memo(function GovernanceIcon3D({
  mouseX, mouseY, time: _time,
}: { mouseX: number; mouseY: number; time: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const targetMouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    targetMouseRef.current.x = mouseX;
    targetMouseRef.current.y = mouseY;
  }, [mouseX, mouseY]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1, rid = 0;
    let internalTime = 0, lastTs = 0;

    const resize = () => {
      const p = canvas.parentElement;
      if (!p) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = p.offsetWidth; h = p.offsetHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const pEdges = pillarEdges();
    const bEdges = baseEdges();
    const sEdges = stepEdges();

    const rings = [
      { r: 0.40, tiltX: 0.50, tiltY: 0.30, speed: 0.25, segments: 3 },
      { r: 0.54, tiltX: 0.65, tiltY: -0.28, speed: -0.18, segments: 3 },
      { r: 0.68, tiltX: 0.42, tiltY: 0.48, speed: 0.14, segments: 2 },
    ];

    const particles: { angle: number; speed: number; dist: number; size: number; phase: number; colorIdx: number }[] = [];
    for (let i = 0; i < 36; i++) {
      particles.push({
        angle: Math.random() * Math.PI * 2, speed: 0.2 + Math.random() * 0.6,
        dist: 0.15 + Math.random() * 0.78, size: 0.8 + Math.random() * 3,
        phase: Math.random() * Math.PI * 2, colorIdx: i % 6,
      });
    }

    function drawEdge(a: V3, b: V3, cx: number, cy: number, fov: number, style: string, lw: number) {
      const pa = project(a, cx, cy, fov), pb = project(b, cx, cy, fov);
      ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]);
      ctx.strokeStyle = style; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke();
    }

    function drawChain(top: V3, bot: V3, cx: number, cy: number, fov: number, alpha: number) {
      const proj: [number, number][] = [];
      for (let s = 0; s <= 12; s++) {
        const t_param = s / 12;
        const droop = 0.06 * 4 * t_param * (1 - t_param);
        const mid: V3 = [top[0] + (bot[0] - top[0]) * t_param, top[1] + (bot[1] - top[1]) * t_param - droop, top[2] + (bot[2] - top[2]) * t_param];
        const p = project(mid, cx, cy, fov); proj.push([p[0], p[1]]);
      }
      ctx.beginPath(); ctx.moveTo(proj[0][0], proj[0][1]);
      for (let i = 1; i < proj.length; i++) ctx.lineTo(proj[i][0], proj[i][1]);
      ctx.strokeStyle = rgba(C.gold, alpha); ctx.lineWidth = 1.0; ctx.lineCap = 'round'; ctx.stroke();
    }

    const draw = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.1);
      lastTs = ts; internalTime += dt;

      const mx = mouseRef.current.x + (targetMouseRef.current.x - mouseRef.current.x) * 0.08;
      const my = mouseRef.current.y + (targetMouseRef.current.y - mouseRef.current.y) * 0.08;
      mouseRef.current.x = mx; mouseRef.current.y = my;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2, cy = h * 0.48;
      const scl = Math.min(w, h) * 0.62;
      const fov = scl * 3.8;
      const t = internalTime;
      const mmx = mx * scl * 0.35, mmy = my * scl * 0.25;
      const mtX = mx * 0.30, mtY = my * 0.25;

      function tr(v: V3): [number, number, number] {
        const r1 = rotX(v, mtY), r2 = rotY(r1, mtX);
        r2[2] += scl * 0.35;
        return project(r2, cx + mmx * 0.5, cy + mmy * 0.4, fov);
      }

      // Aura
      const auraBg = ctx.createRadialGradient(cx, cy, scl * 0.08, cx, cy, scl * 1.4);
      auraBg.addColorStop(0, rgba(C.greenMid, 0.15));
      auraBg.addColorStop(0.3, rgba(C.greenDeep, 0.08));
      auraBg.addColorStop(0.6, rgba(C.greenDeep, 0.03));
      auraBg.addColorStop(1, 'transparent');
      ctx.fillStyle = auraBg; ctx.fillRect(0, 0, w, h);

      // Outer ellipse
      const auraPulse = Math.sin(t * 0.25) * 0.12 + 0.88;
      ctx.beginPath();
      ctx.ellipse(cx + mmx * 0.3, cy + mmy * 0.2, scl * 0.82 * auraPulse, scl * 0.38 * auraPulse, -0.12, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(C.blueMid, 0.12); ctx.lineWidth = 0.8;
      ctx.setLineDash([4, 7]); ctx.lineDashOffset = t * 14; ctx.stroke(); ctx.setLineDash([]);

      // Compliance rings
      for (const ring of rings) {
        const r3d = ring.r * scl, rotAngle = t * ring.speed;
        const tx = ring.tiltX + mtY * 0.15, ty = ring.tiltY + mtX * 0.15;
        for (let seg = 0; seg < ring.segments; seg++) {
          const segStart = (seg / ring.segments) * Math.PI * 2;
          const segEnd = segStart + (Math.PI * 2) / ring.segments - 0.2;
          ctx.beginPath();
          for (let i = 0; i <= 50; i++) {
            const a = segStart + (i / 50) * (segEnd - segStart);
            let v: V3 = [Math.cos(a) * r3d, Math.sin(a) * r3d, 0];
            v = rotX(v, tx); v = rotY(v, ty); v = rotZ(v, rotAngle);
            v[2] += scl * 0.40;
            const p = project(v, cx + mmx * 0.6, cy + mmy * 0.5, fov);
            if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
          }
          const pulse = Math.sin(t * 0.35 + ring.r * 3 + seg) * 0.5 + 0.5;
          ctx.strokeStyle = rgba(C.blueLight, 0.10 + pulse * 0.08 + ring.r * 0.06);
          ctx.lineWidth = ring.r < 0.45 ? 1.6 : ring.r < 0.6 ? 1.2 : 0.8;
          ctx.lineCap = 'round'; ctx.stroke();
        }
      }

      const beamAngle = Math.sin(t * 0.55) * 0.14 + Math.sin(t * 0.33) * 0.04;

      // Step, Base, Pillar
      for (const [a, b] of sEdges) { const ta = tr(a), tb = tr(b); drawEdge(a, b, cx + mmx * 0.5, cy + mmy * 0.4, fov, rgba(C.bronzeDark, 0.25 + (ta[2] + tb[2]) * 0.08), 1.0); }
      for (const [a, b] of bEdges) { const ta = tr(a), tb = tr(b); drawEdge(a, b, cx + mmx * 0.5, cy + mmy * 0.4, fov, rgba(C.bronze, 0.30 + (ta[2] + tb[2]) * 0.08), 1.2); }
      for (const [a, b] of pEdges) { const ta = tr(a), tb = tr(b); drawEdge(a, b, cx + mmx * 0.5, cy + mmy * 0.4, fov, rgba(C.greenBright, 0.28 + (ta[2] + tb[2]) * 0.08), 1.0); }

      // Fluting
      const fz = PILLAR_HALF_D;
      for (let i = -3; i <= 3; i++) {
        const fx = i * 0.022;
        const ta = tr([fx, PILLAR_TOP - 0.04, fz]), tb = tr([fx, PILLAR_BOTTOM + 0.03, fz]);
        drawEdge([fx, PILLAR_TOP - 0.04, fz], [fx, PILLAR_BOTTOM + 0.03, fz], cx + mmx * 0.5, cy + mmy * 0.4, fov, rgba(C.warm, 0.12 + (ta[2] + tb[2]) * 0.03), 0.6);
      }

      // Capital
      const capY = PILLAR_TOP - 0.03;
      for (const side of [-1, 1]) {
        const fx = side * (PILLAR_HALF_W + 0.025);
        drawEdge([fx, capY, fz], [fx, capY, -PILLAR_HALF_D], cx + mmx * 0.5, cy + mmy * 0.4, fov, rgba(C.gold, 0.25), 1.5);
      }

      // Fulcrum
      const fps = fulcrumTri().map(v => tr(v));
      ctx.beginPath(); ctx.moveTo(fps[0][0], fps[0][1]); ctx.lineTo(fps[1][0], fps[1][1]); ctx.lineTo(fps[2][0], fps[2][1]); ctx.closePath();
      ctx.fillStyle = rgba(C.gold, 0.40); ctx.fill();
      ctx.strokeStyle = rgba(C.goldBright, 0.55); ctx.lineWidth = 1.0; ctx.stroke();

      // Beam
      const beamPts = beamCorners(beamAngle), beamProj = beamPts.map(v => tr(v));
      const bPairs = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
      for (const [ai, bi] of bPairs) {
        const pa = beamProj[ai], pb = beamProj[bi];
        ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]);
        ctx.strokeStyle = rgba(C.gold, 0.30 + (pa[2] + pb[2]) * 0.06); ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.stroke();
      }
      // Beam glow
      const bglow = ctx.createLinearGradient(beamProj[0][0], beamProj[0][1], beamProj[1][0], beamProj[1][1]);
      bglow.addColorStop(0, rgba(C.goldLight, 0.10)); bglow.addColorStop(0.5, rgba(C.goldBright, 0.18)); bglow.addColorStop(1, rgba(C.goldLight, 0.10));
      ctx.strokeStyle = bglow; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(beamProj[0][0], beamProj[0][1]); ctx.lineTo(beamProj[1][0], beamProj[1][1]); ctx.stroke();

      // Jewel
      const jp = tr([0, PILLAR_TOP, 0]), jpulse = Math.sin(t * 0.55) * 0.3 + 0.7;
      const jglow = ctx.createRadialGradient(jp[0], jp[1], 0, jp[0], jp[1], scl * 0.08);
      jglow.addColorStop(0, rgba(C.goldLight, 0.60 * jpulse)); jglow.addColorStop(0.4, rgba(C.gold, 0.35 * jpulse)); jglow.addColorStop(1, 'transparent');
      ctx.fillStyle = jglow; ctx.beginPath(); ctx.arc(jp[0], jp[1], scl * 0.08, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(jp[0], jp[1], scl * 0.022, 0, Math.PI * 2); ctx.fillStyle = rgba(C.white, 0.75 * jpulse); ctx.fill();

      // Pans
      const [beamLeft, beamRight] = beamEndpoints(beamAngle);
      for (const [side, beamEnd] of [[-1, beamLeft], [1, beamRight]] as const) {
        const panC: V3 = [beamEnd[0], beamEnd[1] - CHAIN_LENGTH, 0];
        const panTop = panC[1] + PAN_DEPTH * 0.4;

        // Chains
        for (const s of chainStrands(beamEnd, [panC[0], panTop, panC[2]])) {
          drawChain(s.attachTop, s.attachBot, cx + mmx * 0.5, cy + mmy * 0.4, fov, 0.35 + Math.sin(t * 0.5 + side) * 0.08);
        }

        // Rim
        const rimPts = panRimPoints([panC[0], panC[1], panC[2]], PAN_RADIUS, 40);
        const rimProj = rimPts.map(v => tr(v));
        const pMinX = Math.min(...rimProj.map(p => p[0])), pMaxX = Math.max(...rimProj.map(p => p[0]));
        const pMinY = Math.min(...rimProj.map(p => p[1])), pMaxY = Math.max(...rimProj.map(p => p[1]));

        ctx.beginPath(); ctx.moveTo(rimProj[0][0], rimProj[0][1]);
        for (let i = 1; i < rimProj.length; i++) ctx.lineTo(rimProj[i][0], rimProj[i][1]); ctx.closePath();

        const ppulse = Math.sin(t * 0.45 + side) * 0.05 + 1;
        const panGrad = ctx.createLinearGradient(pMinX, pMinY, pMaxX, pMaxY);
        panGrad.addColorStop(0, rgba(C.bronze, 0.35 * ppulse)); panGrad.addColorStop(0.3, rgba(C.gold, 0.42 * ppulse));
        panGrad.addColorStop(0.5, rgba(C.warm, 0.25 * ppulse)); panGrad.addColorStop(0.7, rgba(C.gold, 0.38 * ppulse));
        panGrad.addColorStop(1, rgba(C.bronze, 0.30 * ppulse));
        ctx.fillStyle = panGrad; ctx.fill();
        ctx.strokeStyle = rgba(C.goldBright, 0.45); ctx.lineWidth = 1.6; ctx.stroke();
        ctx.strokeStyle = rgba(C.warmBright, 0.16); ctx.lineWidth = 3; ctx.stroke();

        // Bottom dot
        const bp = tr([panC[0], panC[1] - PAN_DEPTH, panC[2]]);
        const bGlow = ctx.createRadialGradient(bp[0], bp[1], 0, bp[0], bp[1], scl * 0.05);
        bGlow.addColorStop(0, rgba(C.bronzeDark, 0.35)); bGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = bGlow; ctx.beginPath(); ctx.arc(bp[0], bp[1], scl * 0.05, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(bp[0], bp[1], scl * 0.015, 0, Math.PI * 2); ctx.fillStyle = rgba(C.bronze, 0.45); ctx.fill();

        // Weight on left pan
        if (side === -1) {
          const wY = panC[1] + PAN_DEPTH * 0.35, wW = 0.06, wH = 0.08;
          const wC: V3[] = [[panC[0]-wW,wY+wH,0.04],[panC[0]+wW,wY+wH,0.04],[panC[0]+wW,wY,0.04],[panC[0]-wW,wY,0.04]];
          const wProj = wC.map(v => tr(v));
          ctx.beginPath(); ctx.moveTo(wProj[0][0], wProj[0][1]);
          for (let i = 1; i < wProj.length; i++) ctx.lineTo(wProj[i][0], wProj[i][1]); ctx.closePath();
          ctx.fillStyle = rgba(C.gold, 0.45); ctx.fill();
          ctx.strokeStyle = rgba(C.goldBright, 0.60); ctx.lineWidth = 1.2; ctx.stroke();
          const wt = tr([panC[0], wY + wH + 0.01, 0.04]);
          ctx.beginPath(); ctx.arc(wt[0], wt[1], scl * 0.02, 0, Math.PI * 2); ctx.fillStyle = rgba(C.warmBright, 0.60); ctx.fill();
        }
      }

      // Particles
      const pColors = [C.greenGlow, C.blueLight, C.gold, C.warmBright, C.goldLight, C.greenBright];
      for (const p of particles) {
        p.angle += p.speed * dt * 0.6;
        const a = p.angle, dist = p.dist * scl;
        const px = cx + Math.cos(a) * dist + mmx * 0.3, py = cy + Math.sin(a * 0.75) * dist * 0.8 + mmy * 0.2;
        const pulse = Math.sin(t * 0.8 + p.phase) * 0.35 + 0.65, size = p.size * pulse, color = pColors[p.colorIdx];
        const pg = ctx.createRadialGradient(px, py, 0, px, py, size * 4);
        pg.addColorStop(0, rgba(color, 0.28 * pulse)); pg.addColorStop(1, 'transparent');
        ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, size * 4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(px, py, size * 0.6, 0, Math.PI * 2); ctx.fillStyle = rgba(color, 0.50 * pulse); ctx.fill();
      }

      rid = requestAnimationFrame(draw);
    };

    rid = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(rid); ro.disconnect(); };
  }, []);

  return <canvas ref={ref} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />;
});

export default GovernanceIcon3D;