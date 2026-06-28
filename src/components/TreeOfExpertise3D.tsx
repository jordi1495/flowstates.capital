import { useRef, useEffect, memo } from 'react';

/* ═══════════════════════════════════════════════════════════════════════
   TreeOfExpertise3D — 3D organic growth tree for Team hero
   
   A living, breathing 3D tree rendered on canvas. The trunk splits into
   3 major branches (the partners), each subdividing into expertise twigs.
   Golden sap/energy flows upward through the branches. Leaves pulse at
   branch tips. The whole tree gently sways and responds to cursor proximity.
   
   Completely unique from other hero animations — organic, living, warm.
   ═══════════════════════════════════════════════════════════════════════ */

/* ── Types ── */
type V3 = [number, number, number];

/* ── 3D math helpers ── */
const V = (x: number, y: number, z: number): V3 => [x, y, z];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale = (v: V3, s: number): V3 => [v[0] * s, v[1] * s, v[2] * s];
const len = (v: V3): number => Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
const norm = (v: V3): V3 => { const l = len(v); return l > 0.0001 ? scale(v, 1 / l) : [0, 0, 0]; };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, mn: number, mx: number) => Math.max(mn, Math.min(mx, v));

function rotX(v: V3, a: number): V3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c];
}
function rotY(v: V3, a: number): V3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
}

function project(v: V3, cx: number, cy: number, fov: number): [number, number, number] {
  const s = fov / (fov + v[2]);
  return [cx + v[0] * s, cy - v[1] * s, s];
}

/* ── Branch structure ── */
interface Branch {
  start: V3;
  end: V3;
  thickness: number;
  level: number;
  children: Branch[];
  swayPhase: number;
  swaySpeed: number;
  swayAmp: number;
  leafCount: number;
}

interface SapParticle {
  branchIndex: number;
  progress: number;
  speed: number;
  size: number;
  alpha: number;
  phase: number;
}

interface LeafNode {
  pos: V3;
  size: number;
  alpha: number;
  phase: number;
  branchIndex: number;
}

interface AmbientMote {
  pos: V3;
  vel: V3;
  size: number;
  alpha: number;
  phase: number;
}

interface CursorTrailPoint {
  x: number;
  y: number;
  age: number;
  speed: number;
}

/* ── Color palette (warm gold + blue on green bg) ── */
const GOLD = { base: [232, 225, 214] as const, bright: [255, 245, 230] as const, dim: [200, 190, 175] as const };
const BLUE = [184, 200, 216] as const; // Flowstate light blue #B8C8D8
const BLUE_BRIGHT = [210, 225, 240] as const;
const WHITE = [255, 255, 255] as const;

const GREEN_BG = [10, 16, 13] as const;

function rgba(c: readonly [number, number, number] | [number, number, number], a: number): string {
  return `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
}

/* ── Build the tree ── */
function buildTree(treeH: number, treeBaseY: number, spread: number): Branch {
  const trunkBase: V3 = [0, treeBaseY + treeH * 0.1, 60];
  const trunkTop: V3 = [0, treeBaseY - treeH * 0.35, 40];

  // 3 main branches (partners) fanning out
  const mainAngles = [
    { xy: -0.55, z: 0.15, swayPhase: 0 },
    { xy: 0.1, z: -0.2, swayPhase: Math.PI * 0.7 },
    { xy: 0.6, z: 0.08, swayPhase: Math.PI * 1.3 },
  ];

  const mainBranches: Branch[] = mainAngles.map((ma, i) => {
    const mainLen = treeH * 0.38;
    const mainDir: V3 = norm([
      Math.cos(ma.xy) * spread * 0.9,
      -mainLen,
      Math.sin(ma.xy) * spread * 0.35 + ma.z * spread * 0.5,
    ]);
    const mainEnd: V3 = add(trunkTop, mainDir);

    // Each main branch splits into 2-3 sub-branches
    const subCount = 2 + (i % 2);
    const subBranches: Branch[] = [];
    for (let s = 0; s < subCount; s++) {
      const subAngle = ((s / subCount) - 0.5) * 0.9 + (i - 1) * 0.25;
      const subLen = mainLen * 0.55;
      const tiltZ = (s - (subCount - 1) / 2) * 0.3;
      const subDir: V3 = norm([
        mainDir[0] * 0.6 + Math.cos(subAngle) * subLen * 0.7,
        -subLen * 0.85,
        mainDir[2] * 0.5 + tiltZ * subLen * 0.5,
      ]);
      const subEnd: V3 = add(mainEnd, subDir);

      // Twigs from sub-branch
      const twigCount = 2 + Math.floor(Math.random() * 2);
      const twigs: Branch[] = [];
      for (let t = 0; t < twigCount; t++) {
        const twigAngle = ((t / twigCount) - 0.5) * 1.2;
        const twigLen = subLen * 0.4;
        const twigDir: V3 = norm([
          subDir[0] * 0.4 + Math.cos(twigAngle) * twigLen * 0.6,
          -twigLen * 0.7 + (t - 1) * twigLen * 0.2,
          subDir[2] * 0.3 + Math.sin(twigAngle) * twigLen * 0.4,
        ]);
        twigs.push({
          start: subEnd,
          end: add(subEnd, twigDir),
          thickness: 1.5 + Math.random() * 1,
          level: 3,
          children: [],
          swayPhase: Math.random() * Math.PI * 2,
          swaySpeed: 0.35 + Math.random() * 0.3,
          swayAmp: 0.03 + Math.random() * 0.04,
          leafCount: 2 + Math.floor(Math.random() * 3),
        });
      }

      subBranches.push({
        start: mainEnd,
        end: subEnd,
        thickness: 3.5 + Math.random() * 1.5,
        level: 2,
        children: twigs,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.2 + Math.random() * 0.25,
        swayAmp: 0.02 + Math.random() * 0.03,
        leafCount: 1 + Math.floor(Math.random() * 2),
      });
    }

    return {
      start: trunkTop,
      end: mainEnd,
      thickness: 6 + Math.random() * 2,
      level: 1,
      children: subBranches,
      swayPhase: ma.swayPhase,
      swaySpeed: 0.15 + Math.random() * 0.15,
      swayAmp: 0.015 + Math.random() * 0.02,
      leafCount: 2 + Math.floor(Math.random() * 2),
    };
  });

  return {
    start: trunkBase,
    end: trunkTop,
    thickness: 10,
    level: 0,
    children: mainBranches,
    swayPhase: 0,
    swaySpeed: 0.08,
    swayAmp: 0.008,
    leafCount: 0,
  };
}

/* ── Flatten branches ── */
function flattenBranches(root: Branch, out: Branch[] = []): Branch[] {
  out.push(root);
  for (const c of root.children) flattenBranches(c, out);
  return out;
}

/* ── Gather leaf positions ── */
function gatherLeaves(root: Branch, leaves: LeafNode[], bi: number, offset: { v: number }): void {
  if (root.children.length === 0 || root.level >= 3) {
    for (let l = 0; l < root.leafCount; l++) {
      const scatter: V3 = [
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 8,
      ];
      leaves.push({
        pos: add(root.end, scatter),
        size: 2 + Math.random() * 3.5,
        alpha: 0.5 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
        branchIndex: bi,
      });
    }
  }
  for (const c of root.children) {
    gatherLeaves(c, leaves, bi, offset);
  }
}

/* ═══════════════════════════════════════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════════════════════════════════════ */

export default memo(function TreeOfExpertise3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -9999, y: -9999, tx: -9999, ty: -9999, px: -9999, py: -9999, clicking: false, clickFlash: 0 });
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1, animId = 0;
    let globalT = 0;

    /* ── State containers ── */
    let allBranches: Branch[] = [];
    let leafNodes: LeafNode[] = [];
    let sapParticles: SapParticle[] = [];
    let ambientMotes: AmbientMote[] = [];
    let cursorTrail: CursorTrailPoint[] = [];
    let rootBranch: Branch;
    function resize() {
      const p = canvas!.parentElement;
      if (!p) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = p.offsetWidth;
      h = p.offsetHeight;
      canvas!.width = w * dpr;
      canvas!.height = h * dpr;
      initScene();
    }

    function initScene() {
      const treeH = h * 0.72;
      const treeBaseY = h * 0.82;
      const spread = Math.min(w, h) * 0.38;

      rootBranch = buildTree(treeH, treeBaseY, spread);
      allBranches = flattenBranches(rootBranch);

      // Leaves
      leafNodes = [];
      const leafOffset = { v: 0 };
      allBranches.forEach((b, bi) => gatherLeaves(b, leafNodes, bi, leafOffset));

      // Sap particles
      sapParticles = [];
      const totalBranches = allBranches.length;
      for (let i = 0; i < 80; i++) {
        sapParticles.push({
          branchIndex: Math.floor(Math.random() * totalBranches),
          progress: Math.random(),
          speed: 0.002 + Math.random() * 0.006,
          size: 0.6 + Math.random() * 2.2,
          alpha: 0.3 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2,
        });
      }

      // Ambient motes
      ambientMotes = [];
      for (let i = 0; i < 45; i++) {
        ambientMotes.push({
          pos: [(Math.random() - 0.5) * w * 1.2, (Math.random() - 0.5) * h * 1.2, 30 + Math.random() * 100],
          vel: [(Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.2 - 0.1, (Math.random() - 0.5) * 0.15],
          size: 0.5 + Math.random() * 2,
          alpha: 0.1 + Math.random() * 0.25,
          phase: Math.random() * Math.PI * 2,
        });
      }

      cursorTrail = [];
    }
    interface BranchRender {
      branch: Branch;
      sx: number; sy: number;
      ex: number; ey: number;
      avgDepth: number;
      swayedS: V3;
      swayedE: V3;
    }

    function computeBranch(
      branch: Branch,
      cx: number, cy: number, fov: number,
      swayAngle: number, cursorInfluence: number, cursorDir: V3,
      t: number,
    ): BranchRender {
      const sway = Math.sin(t * branch.swaySpeed + branch.swayPhase) * branch.swayAmp * swayAngle;

      let s: V3 = [...branch.start];
      let e: V3 = [...branch.end];

      s[0] += Math.cos(sway) * 4 * (branch.level + 1);
      s[1] += Math.sin(sway * 0.7) * 3 * (branch.level + 1);
      e[0] += Math.cos(sway * 1.3) * 6 * (branch.level + 1);
      e[1] += Math.sin(sway * 0.9) * 4 * (branch.level + 1);

      if (cursorInfluence > 0.01) {
        const pullStrength = cursorInfluence * 0.12 * (branch.level + 1) * 0.6;
        e[0] += cursorDir[0] * pullStrength * 60;
        e[1] += cursorDir[1] * pullStrength * 40;
      }

      const [sx, sy, sd] = project(s, cx, cy, fov);
      const [ex, ey, ed] = project(e, cx, cy, fov);

      return {
        branch, sx, sy, ex, ey,
        avgDepth: (sd + ed) * 0.5,
        swayedS: s, swayedE: e,
      };
    }

    function renderBranch(br: BranchRender, cursorInfluence: number) {
      const { branch, sx, sy, ex, ey, avgDepth } = br;
      const ad = avgDepth;

      // Glow behind
      const glowAlpha = 0.08 * ad * (1 + cursorInfluence * 2);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.lineWidth = branch.thickness * 2.5 * ad;
      ctx.strokeStyle = rgba(GOLD.bright, glowAlpha);
      ctx.lineCap = 'round';
      ctx.stroke();

      // Main stroke
      const branchAlpha = (0.55 + branch.level * 0.1) * ad * (1 + cursorInfluence * 0.5);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      const col = branch.level === 0 ? GOLD.bright : branch.level === 1 ? GOLD.base : BLUE;
      ctx.strokeStyle = rgba(col, branchAlpha);
      ctx.lineWidth = branch.thickness * ad;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Inner highlight
      const hlAlpha = 0.15 * ad;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.strokeStyle = rgba(WHITE, hlAlpha);
      ctx.lineWidth = branch.thickness * 0.3 * ad;
      ctx.stroke();
    }

    function render(ts: number) {
      globalT = ts * 0.001;

      // Smooth mouse
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const tx = mouseRef.current.tx;
      const ty = mouseRef.current.ty;

      if (tx > -5000) {
        mouseRef.current.x += (tx - mx) * 0.07;
        mouseRef.current.y += (ty - my) * 0.07;
      } else {
        mouseRef.current.x += (w * 0.5 - mx) * 0.015;
        mouseRef.current.y += (h * 0.55 - my) * 0.015;
      }

      const smoothMX = mx;
      const smoothMY = my;

      const cx = w * 0.5;
      const cy = h * 0.5;
      const fov = Math.max(w, h) * 0.9;
      const t = globalT;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      /* ── Background radial glow ── */
      const bgGrad = ctx.createRadialGradient(cx, cy + h * 0.15, h * 0.05, cx, cy, Math.max(w, h) * 0.9);
      bgGrad.addColorStop(0, 'rgba(22,42,34,0.22)');
      bgGrad.addColorStop(0.3, 'rgba(15,28,22,0.1)');
      bgGrad.addColorStop(0.6, 'rgba(8,16,12,0.03)');
      bgGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      /* ── Root glow at base ── */
      const rootGlow = ctx.createRadialGradient(cx, h * 0.82, 0, cx, h * 0.82, h * 0.35);
      rootGlow.addColorStop(0, 'rgba(232,225,214,0.08)');
      rootGlow.addColorStop(0.3, 'rgba(22,42,34,0.06)');
      rootGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = rootGlow;
      ctx.fillRect(0, 0, w, h);

      /* ── Subterranean root hints ── */
      const rootBaseY = h * 0.84;
      const rootSpread = w * 0.22;
      for (let i = 0; i < 5; i++) {
        const ra = ((i / 5) - 0.5) * 0.9;
        const rx = cx + Math.sin(ra) * rootSpread;
        const rLen = rootSpread * (0.4 + Math.random() * 0.5);
        const ry = rootBaseY + rLen * 0.6;
        const rex = rx + Math.sin(ra * 0.8) * rLen * 0.8;
        const rey = ry + rLen;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rex, rey);
        ctx.strokeStyle = rgba(GOLD.dim, 0.08 + Math.sin(t * 0.15 + i) * 0.02);
        ctx.lineWidth = 1 + Math.random() * 1.5;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      /* ── Compute cursor influence ── */
      let cursorInfluence = 0;
      let cursorDir: V3 = [0, 0, 0];
      if (smoothMX > -5000) {
        const dx = smoothMX - cx;
        const dy = smoothMY - (h * 0.5);
        const dist = Math.sqrt(dx * dx + dy * dy);
        const maxDist = Math.max(w, h) * 0.55;
        if (dist < maxDist && dist > 1) {
          cursorInfluence = Math.pow(1 - dist / maxDist, 1.5);
          cursorDir = [dx / dist, dy / dist, 0];
        }
      }

      /* ── Draw ambient motes (behind tree) ── */
      for (const mote of ambientMotes) {
        mote.pos = add(mote.pos, mote.vel);
        if (mote.pos[1] < -h * 0.3) mote.pos[1] = h * 1.1;
        if (mote.pos[1] > h * 1.1) mote.pos[1] = -h * 0.3;
        if (Math.abs(mote.pos[0]) > w * 0.7) mote.pos[0] *= -0.9;

        const [sx, sy, sz] = project(mote.pos, cx, cy, fov);
        if (sx > -20 && sx < w + 20 && sy > -20 && sy < h + 20) {
          const pulse = Math.sin(t * 0.5 + mote.phase) * 0.35 + 0.65;
          const alpha = mote.alpha * sz * pulse;
          ctx.beginPath();
          ctx.arc(sx, sy, mote.size * sz * 2, 0, Math.PI * 2);
          ctx.fillStyle = rgba(BLUE, alpha * 0.6);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(sx, sy, mote.size * sz * 0.6, 0, Math.PI * 2);
          ctx.fillStyle = rgba(GOLD.bright, alpha);
          ctx.fill();
        }
      }
      /* ── Compute all branch projections ── */
      const branchRenders: BranchRender[] = [];
      for (const branch of allBranches) {
        branchRenders.push(
          computeBranch(branch, cx, cy, fov, 1, cursorInfluence, cursorDir, t)
        );
      }

      /* ── Draw branches sorted by depth (back to front) ── */
      branchRenders.sort((a, b) => a.avgDepth - b.avgDepth);
      for (const br of branchRenders) {
        renderBranch(br, cursorInfluence);
      }

      /* ── Sap particles flowing along branches ── */
      for (const sp of sapParticles) {
        sp.progress += sp.speed;
        if (sp.progress > 1) sp.progress = 0;

        const branch = allBranches[sp.branchIndex % allBranches.length];
        if (!branch) continue;

        // Interpolate position along branch
        const segStart = branch.start;
        const segEnd = branch.end;
        const px = lerp(segStart[0], segEnd[0], sp.progress);
        const py = lerp(segStart[1], segEnd[1], sp.progress);
        const pz = lerp(segStart[2], segEnd[2], sp.progress);

        // Apply slight sway
        const sapSway = Math.sin(t * branch.swaySpeed + branch.swayPhase) * branch.swayAmp;
        const fx = px + sapSway * 3;
        const fy = py + Math.sin(sapSway * 0.7) * 2;

        const [sx, sy, sz] = project([fx, fy, pz], cx, cy, fov);

        if (sx > -10 && sx < w + 10 && sy > -10 && sy < h + 10 && sz > 0.1) {
          const pulse = Math.sin(t * 1.5 + sp.phase) * 0.3 + 0.7;
          const alpha = sp.alpha * sz * pulse;

          // Glow
          const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, sp.size * 3 * sz);
          g.addColorStop(0, rgba(GOLD.bright, alpha * 0.7));
          g.addColorStop(1, 'transparent');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(sx, sy, sp.size * 3 * sz, 0, Math.PI * 2);
          ctx.fill();

          // Core
          ctx.beginPath();
          ctx.arc(sx, sy, sp.size * 0.5 * sz, 0, Math.PI * 2);
          ctx.fillStyle = rgba(WHITE, alpha);
          ctx.fill();
        }
      }

      /* ── Leaf nodes ── */
      for (const leaf of leafNodes) {
        const sway = Math.sin(t * 0.3 + leaf.phase) * 4 + Math.cos(t * 0.25 + leaf.phase * 1.3) * 3;

        const lx = leaf.pos[0] + sway;
        const ly = leaf.pos[1] + Math.sin(t * 0.22 + leaf.phase) * 3;
        const lz = leaf.pos[2];

        const [sx, sy, sz] = project([lx, ly, lz], cx, cy, fov);

        if (sx > -15 && sx < w + 15 && sy > -15 && sy < h + 15 && sz > 0.1) {
          const pulse = Math.sin(t * 0.6 + leaf.phase) * 0.3 + 0.7;

          // Proximity glow boost
          let proxBoost = 0;
          if (smoothMX > -5000) {
            const ddx = smoothMX - sx;
            const ddy = smoothMY - sy;
            const dd = Math.sqrt(ddx * ddx + ddy * ddy);
            if (dd < 120) proxBoost = Math.pow(1 - dd / 120, 2);
          }

          const alpha = leaf.alpha * sz * (pulse + proxBoost * 0.4);

          // Glow
          const lg = ctx.createRadialGradient(sx, sy, 0, sx, sy, leaf.size * 3 * sz);
          lg.addColorStop(0, rgba(GOLD.bright, alpha * 0.6));
          lg.addColorStop(0.5, rgba(BLUE, alpha * 0.25));
          lg.addColorStop(1, 'transparent');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(sx, sy, leaf.size * 3 * sz, 0, Math.PI * 2);
          ctx.fill();

          // Core dot
          ctx.beginPath();
          ctx.arc(sx, sy, leaf.size * 0.7 * sz, 0, Math.PI * 2);
          ctx.fillStyle = rgba(WHITE, alpha * 0.9);
          ctx.fill();
        }
      }

      /* ── Central core glow at trunk base ── */
      const coreY = h * 0.78;
      const corePulse = Math.sin(t * 0.35) * 0.2 + 0.8;
      const coreR = Math.min(w, h) * 0.06 * corePulse;

      const cg = ctx.createRadialGradient(cx, coreY, 0, cx, coreY, coreR * 7);
      cg.addColorStop(0, 'rgba(255,245,230,0.2)');
      cg.addColorStop(0.2, 'rgba(232,225,214,0.12)');
      cg.addColorStop(0.5, 'rgba(22,42,34,0.04)');
      cg.addColorStop(1, 'transparent');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cx, coreY, coreR * 7, 0, Math.PI * 2);
      ctx.fill();

      // Core dot
      const coreGrad = ctx.createRadialGradient(cx, coreY, 0, cx, coreY, coreR);
      coreGrad.addColorStop(0, 'rgba(255,255,255,0.9)');
      coreGrad.addColorStop(0.3, 'rgba(255,245,230,0.6)');
      coreGrad.addColorStop(1, 'rgba(232,225,214,0.1)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, coreY, coreR, 0, Math.PI * 2);
      ctx.fill();

      /* ── Elegant four-pointed star cursor + blue light trail ── */
      const cursorSpeed = smoothMX > -5000
        ? Math.sqrt(
            (smoothMX - mouseRef.current.px) ** 2 +
            (smoothMY - mouseRef.current.py) ** 2,
          )
        : 0;

      // Update previous position
      mouseRef.current.px = smoothMX;
      mouseRef.current.py = smoothMY;

      // Decay click flash
      mouseRef.current.clickFlash *= 0.88;
      if (mouseRef.current.clickFlash < 0.01) mouseRef.current.clickFlash = 0;

      if (smoothMX > -5000) {
        // Add trail point (more points when moving fast)
        const addInterval = Math.max(1, 8 - cursorSpeed * 0.4);
        const last = cursorTrail[cursorTrail.length - 1];
        if (!last || Math.hypot(smoothMX - last.x, smoothMY - last.y) > addInterval) {
          cursorTrail.push({ x: smoothMX, y: smoothMY, age: 0, speed: cursorSpeed });
        }

        // Age & prune trail
        for (const pt of cursorTrail) pt.age += 0.016;
        while (cursorTrail.length > 50 || (cursorTrail.length > 0 && cursorTrail[0].age > 0.8)) {
          cursorTrail.shift();
        }

        /* ── Draw blue light trail ── */
        if (cursorTrail.length > 1) {
          // Soft glow path behind cursor
          for (let i = 0; i < cursorTrail.length - 1; i++) {
            const a = cursorTrail[i];
            const b = cursorTrail[i + 1];
            const lifeFrac = 1 - a.age / 0.8;
            if (lifeFrac <= 0) continue;

            const trailAlpha = lifeFrac * 0.35;
            const trailWidth = lifeFrac * 4 * (0.6 + a.speed * 0.08);

            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = rgba(BLUE, trailAlpha);
            ctx.lineWidth = trailWidth;
            ctx.lineCap = 'round';
            ctx.stroke();

            // Brighter inner core
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = rgba(BLUE_BRIGHT, trailAlpha * 0.6);
            ctx.lineWidth = trailWidth * 0.3;
            ctx.stroke();
          }

          // Trail endpoint glow dots (fading along trail)
          for (let i = 0; i < cursorTrail.length; i += 2) {
            const pt = cursorTrail[i];
            const lifeFrac = 1 - pt.age / 0.8;
            if (lifeFrac <= 0.05) continue;
            const dotAlpha = lifeFrac * 0.25;
            const g = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, 8 * lifeFrac);
            g.addColorStop(0, rgba(BLUE_BRIGHT, dotAlpha));
            g.addColorStop(1, 'transparent');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 8 * lifeFrac, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        /* ── Click flash ring ── */
        if (mouseRef.current.clickFlash > 0.01) {
          const cf = mouseRef.current.clickFlash;
          const ringR = (1 - cf) * 60 + 10;
          const ringAlpha = cf * 0.6;

          // Expanding ring
          ctx.beginPath();
          ctx.arc(smoothMX, smoothMY, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = rgba(BLUE_BRIGHT, ringAlpha);
          ctx.lineWidth = 1.5 * cf;
          ctx.stroke();

          // Central flash
          const fg = ctx.createRadialGradient(smoothMX, smoothMY, 0, smoothMX, smoothMY, 25 * cf);
          fg.addColorStop(0, rgba(WHITE, cf * 0.8));
          fg.addColorStop(0.4, rgba(BLUE_BRIGHT, cf * 0.5));
          fg.addColorStop(1, 'transparent');
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(smoothMX, smoothMY, 25 * cf, 0, Math.PI * 2);
          ctx.fill();
        }

        /* ── Four-pointed star cursor ── */
        const starGlow = 0.7 + cursorSpeed * 0.06 + mouseRef.current.clickFlash * 0.5;
        const starGlowClamped = Math.min(starGlow, 1);
        const baseR = 8;
        const outerR = baseR + cursorSpeed * 0.3 + mouseRef.current.clickFlash * 14;
        const innerR = baseR * 0.3;

        // Draw the four-pointed star as two perpendicular diamond shapes
        // (like a sparkle/compass: up, right, down, left)
        const drawStar = (rotation: number, scale: number, alpha: number, color: readonly [number, number, number], lw: number) => {
          const cos = Math.cos(rotation);
          const sin = Math.sin(rotation);
          const rot = (px: number, py: number): [number, number] => [
            px * cos - py * sin,
            px * sin + py * cos,
          ];

          ctx.beginPath();
          // Right point
          const [rx, ry] = rot(outerR * scale, 0);
          ctx.moveTo(smoothMX + rx, smoothMY + ry);
          // Top-right to Top
          const [trx, try_] = rot(innerR * scale, -innerR * scale);
          ctx.lineTo(smoothMX + trx, smoothMY + try_);
          const [tx, ty] = rot(0, -outerR * scale);
          ctx.lineTo(smoothMX + tx, smoothMY + ty);
          // Top-left to Left
          const [tlx, tly] = rot(-innerR * scale, -innerR * scale);
          ctx.lineTo(smoothMX + tlx, smoothMY + tly);
          const [lx, ly] = rot(-outerR * scale, 0);
          ctx.lineTo(smoothMX + lx, smoothMY + ly);
          // Bottom-left to Bottom
          const [blx, bly] = rot(-innerR * scale, innerR * scale);
          ctx.lineTo(smoothMX + blx, smoothMY + bly);
          const [bx, by] = rot(0, outerR * scale);
          ctx.lineTo(smoothMX + bx, smoothMY + by);
          // Bottom-right back to Right
          const [brx, bry] = rot(innerR * scale, innerR * scale);
          ctx.lineTo(smoothMX + brx, smoothMY + bry);
          ctx.closePath();

          ctx.fillStyle = rgba(color, alpha);
          ctx.shadowColor = rgba(color, alpha * 0.8);
          ctx.shadowBlur = lw * 3;
          ctx.fill();
          ctx.shadowBlur = 0;

          // Also draw as stroke for extra elegance
          ctx.strokeStyle = rgba(color, alpha * 0.7);
          ctx.lineWidth = lw;
          ctx.stroke();
        };

        // Soft outer glow
        const outerG = ctx.createRadialGradient(smoothMX, smoothMY, 0, smoothMX, smoothMY, outerR * 2.5);
        outerG.addColorStop(0, rgba(BLUE_BRIGHT, starGlowClamped * 0.35));
        outerG.addColorStop(0.5, rgba(BLUE, starGlowClamped * 0.12));
        outerG.addColorStop(1, 'transparent');
        ctx.fillStyle = outerG;
        ctx.beginPath();
        ctx.arc(smoothMX, smoothMY, outerR * 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Main star — slightly rotated for elegance
        drawStar(Math.PI * 0.08, 1, starGlowClamped, BLUE_BRIGHT, 0.8);
        // Inner brighter star (same rotation)
        drawStar(Math.PI * 0.08, 0.45, Math.min(starGlowClamped * 1.3, 1), WHITE, 0.5);
        // Tiny center dot
        ctx.beginPath();
        ctx.arc(smoothMX, smoothMY, 2, 0, Math.PI * 2);
        ctx.fillStyle = rgba(WHITE, starGlowClamped);
        ctx.fill();
      } else {
        // Cursor left — fade trail quickly
        for (const pt of cursorTrail) pt.age += 0.05;
        while (cursorTrail.length > 0 && cursorTrail[0].age > 0.8) cursorTrail.shift();
      }

      /* ── Vignette ── */
      const vig = ctx.createRadialGradient(cx, cy, Math.max(w, h) * 0.3, cx, cy, Math.max(w, h) * 0.85);
      vig.addColorStop(0, 'transparent');
      vig.addColorStop(1, 'rgba(10,16,13,0.55)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      /* ── Top blend for text readability ── */
      const topBlend = ctx.createLinearGradient(0, 0, 0, h * 0.55);
      topBlend.addColorStop(0, 'rgba(22,42,34,0.52)');
      topBlend.addColorStop(0.35, 'rgba(22,42,34,0.12)');
      topBlend.addColorStop(1, 'transparent');
      ctx.fillStyle = topBlend;
      ctx.fillRect(0, 0, w, h * 0.55);

      animId = requestAnimationFrame(render);
    }

    /* ── Mouse events ── */
    function onMove(e: MouseEvent) {
      const rect = canvas!.getBoundingClientRect();
      mouseRef.current.tx = e.clientX - rect.left;
      mouseRef.current.ty = e.clientY - rect.top;
    }
    function onLeave() {
      mouseRef.current.tx = -9999;
      mouseRef.current.ty = -9999;
    }
    function onDown() {
      mouseRef.current.clicking = true;
      mouseRef.current.clickFlash = 1;
    }
    function onUp() {
      mouseRef.current.clicking = false;
    }

    resize();
    window.addEventListener('resize', resize);
    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('mouseleave', onLeave);
    canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('mouseleave', onLeave);
      canvas.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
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