import { useRef, useEffect, memo } from 'react';

// ═══════════════════════════════════════════════════════════════════════════
// 3D VECTOR MATH
// ═══════════════════════════════════════════════════════════════════════════

type Vec3 = [number, number, number];

const V = (x: number, y: number, z: number): Vec3 => [x, y, z];
const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale = (v: Vec3, s: number): Vec3 => [v[0] * s, v[1] * s, v[2] * s];
const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (v: Vec3): number => Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
const norm = (v: Vec3): Vec3 => { const l = len(v); return l > 0.0001 ? scale(v, 1 / l) : v; };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

function rotX(v: Vec3, a: number): Vec3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c];
}
function rotY(v: Vec3, a: number): Vec3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
}
function rotZ(v: Vec3, a: number): Vec3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
}
function project(v: Vec3, cx: number, cy: number, fov: number): [number, number, number] {
  const s = fov / (fov + v[2]);
  return [cx + v[0] * s, cy - v[1] * s, s];
}

// ═══════════════════════════════════════════════════════════════════════════
// SHAPE GENERATORS
// ═══════════════════════════════════════════════════════════════════════════

interface Geometry {
  verts: Vec3[];
  edges: [number, number][];
  faces: [number, number, number][];
}

function makeIcosahedron(r: number): Geometry {
  const t = (1 + Math.sqrt(5)) / 2;
  const verts: Vec3[] = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ].map(v => norm(v)).map(v => scale(v, r));

  const faces: [number, number, number][] = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];

  const edgeSet = new Set<string>();
  const edges: [number, number][] = [];
  for (const [a, b, c] of faces) {
    for (const [v1, v2] of [[a, b], [b, c], [c, a]]) {
      const key = Math.min(v1, v2) + '_' + Math.max(v1, v2);
      if (!edgeSet.has(key)) { edgeSet.add(key); edges.push([v1, v2]); }
    }
  }
  return { verts, edges, faces };
}

function makeDodecahedron(r: number): Geometry {
  const t = (1 + Math.sqrt(5)) / 2;
  const verts: Vec3[] = [
    [-1, -1, -1], [-1, -1, 1], [-1, 1, -1], [-1, 1, 1],
    [1, -1, -1], [1, -1, 1], [1, 1, -1], [1, 1, 1],
    [0, -t, -1 / t], [0, -t, 1 / t], [0, t, -1 / t], [0, t, 1 / t],
    [-1 / t, 0, -t], [1 / t, 0, -t], [-1 / t, 0, t], [1 / t, 0, t],
    [-t, -1 / t, 0], [-t, 1 / t, 0], [t, -1 / t, 0], [t, 1 / t, 0],
  ].map(v => norm(v)).map(v => scale(v, r));

  const faceIndices: number[][] = [
    [0, 8, 9, 4, 16], [0, 16, 17, 2, 12], [0, 12, 13, 8],
    [1, 9, 8, 5, 14], [1, 14, 15, 3, 17], [1, 17, 16, 9],
    [2, 10, 11, 3, 17], [2, 17, 16, 0, 12], [2, 12, 13, 6, 10],
    [3, 15, 14, 1, 17], [3, 11, 10, 6, 7], [3, 7, 15],
    [4, 18, 19, 7, 6], [4, 6, 13, 8], [4, 8, 9, 5, 18],
    [5, 14, 1, 9], [5, 18, 19, 15, 14], [5, 9, 8, 4, 18],
    [7, 6, 10, 11], [7, 19, 18, 4, 6], [7, 11, 3, 15, 19],
    [0, 12, 2, 10, 13], [8, 13, 12, 0],
  ];

  const faces: [number, number, number][] = [];
  for (const face of faceIndices) {
    for (let i = 1; i < face.length - 1; i++) {
      faces.push([face[0], face[i], face[i + 1]]);
    }
  }

  const edgeSet = new Set<string>();
  const edges: [number, number][] = [];
  for (const face of faceIndices) {
    for (let i = 0; i < face.length; i++) {
      const a = face[i], b = face[(i + 1) % face.length];
      const key = Math.min(a, b) + '_' + Math.max(a, b);
      if (!edgeSet.has(key)) { edgeSet.add(key); edges.push([a, b]); }
    }
  }
  return { verts, edges, faces };
}

function makeStellaOctangula(r: number): Geometry {
  const verts: Vec3[] = [
    [r, r, r], [r, -r, -r], [-r, r, -r], [-r, -r, r],
    [-r, -r, -r], [-r, r, r], [r, -r, r], [r, r, -r],
  ].map(v => norm(v)).map(v => scale(v, r));

  const faces: [number, number, number][] = [
    [0, 2, 1], [0, 1, 3], [0, 3, 2],
    [4, 5, 6], [4, 6, 7], [4, 7, 5],
    [0, 5, 2], [0, 6, 3], [0, 7, 1],
    [4, 1, 7], [4, 2, 5], [4, 3, 6],
  ];

  const edgeSet = new Set<string>();
  const edges: [number, number][] = [];
  for (const [a, b, c] of faces) {
    for (const [v1, v2] of [[a, b], [b, c], [c, a]]) {
      const key = Math.min(v1, v2) + '_' + Math.max(v1, v2);
      if (!edgeSet.has(key)) { edgeSet.add(key); edges.push([v1, v2]); }
    }
  }
  return { verts, edges, faces };
}

// ═══════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════

interface Core {
  geom: Geometry;
  rot: Vec3;
  rotSpeed: Vec3;
  scale: number;
  strokeColor: string;
  fillColor: string;
  glowColor: string;
  orbitPhase: number;
  orbitDist: number;
  orbitSpeed: number;
  // These get computed each frame
  worldPos: Vec3;
  projectedVerts: [number, number, number][];
  transformedVerts: Vec3[];
}

interface FlowParticle {
  progress: number;
  speed: number;
  fromCore: number;
  toCore: number;
  size: number;
  alpha: number;
  phase: number;
}

interface AmbientMote {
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

// ═══════════════════════════════════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════

const FLOW_PARTICLE_COUNT = 60;
const AMBIENT_MOTE_COUNT = 50;
const MAX_CURSOR_GLOWS = 25;

// ═══════════════════════════════════════════════════════════════════════════
// COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

export default memo(function TeamConstellationScene3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -9999, y: -9999, tx: -9999, ty: -9999 });
  const coresRef = useRef<Core[]>([]);
  const flowsRef = useRef<FlowParticle[]>([]);
  const motesRef = useRef<AmbientMote[]>([]);
  const cursorGlowsRef = useRef<CursorGlow[]>([]);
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
      const maxDim = Math.max(w, h);
      const baseR = maxDim * 0.18;

      // Three cores — each a different geometric shape
      const coreDefs = [
        {
          geom: makeIcosahedron(baseR),
          rot: V(0.3, 0.2, 0.5),
          rotSpeed: V(0.004, 0.006, 0.003),
          scale: 1.0,
          strokeColor: '#E8E1D6',
          fillColor: '#E8E1D6',
          glowColor: '#E8E1D6',
          orbitPhase: 0,
          orbitDist: maxDim * 0.25,
          orbitSpeed: 0.35,
        },
        {
          geom: makeDodecahedron(baseR * 0.9),
          rot: V(-0.4, 0.6, -0.2),
          rotSpeed: V(-0.005, 0.004, 0.005),
          scale: 0.9,
          strokeColor: '#B8C8D8',
          fillColor: '#B8C8D8',
          glowColor: '#B8C8D8',
          orbitPhase: Math.PI * 2 / 3,
          orbitDist: maxDim * 0.25,
          orbitSpeed: 0.35,
        },
        {
          geom: makeStellaOctangula(baseR * 0.8),
          rot: V(0.6, -0.3, 0.8),
          rotSpeed: V(0.006, -0.005, 0.004),
          scale: 0.8,
          strokeColor: '#E8E1D6',
          fillColor: '#E8E1D6',
          glowColor: '#E8E1D6',
          orbitPhase: Math.PI * 4 / 3,
          orbitDist: maxDim * 0.25,
          orbitSpeed: 0.35,
        },
      ];

      const cx = w * 0.5;
      const cy = h * 0.38; // slightly above center for visual balance
      const z = 100;

      coresRef.current = coreDefs.map(def => {
        const angle = def.orbitPhase;
        return {
          ...def,
          worldPos: V(
            cx + Math.cos(angle) * def.orbitDist,
            cy + Math.sin(angle) * def.orbitDist * 0.7,
            z,
          ),
          projectedVerts: [],
          transformedVerts: [],
        } as Core;
      });

      // Flow particles between cores
      const flows: FlowParticle[] = [];
      for (let i = 0; i < FLOW_PARTICLE_COUNT; i++) {
        flows.push({
          progress: Math.random(),
          speed: 0.002 + Math.random() * 0.006,
          fromCore: i % 3,
          toCore: (i + 1 + Math.floor(Math.random() * 2)) % 3,
          size: 0.6 + Math.random() * 1.8,
          alpha: 0.2 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2,
        });
      }
      flowsRef.current = flows;

      // Ambient motes
      const motes: AmbientMote[] = [];
      const spread = maxDim * 0.8;
      for (let i = 0; i < AMBIENT_MOTE_COUNT; i++) {
        motes.push({
          x: (Math.random() - 0.5) * spread * 2,
          y: (Math.random() - 0.5) * spread * 2,
          z: 20 + Math.random() * 200,
          size: 0.5 + Math.random() * 2.5,
          alpha: 0.08 + Math.random() * 0.22,
          phase: Math.random() * Math.PI * 2,
          vx: (Math.random() - 0.5) * 0.2,
          vy: (Math.random() - 0.5) * 0.2,
        });
      }
      motesRef.current = motes;
      cursorGlowsRef.current = [];
      initRef.current = true;
    }

    function render(timestamp: number) {
      globalT = timestamp * 0.001;

      // Smooth mouse
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const tx = mouseRef.current.tx;
      const ty = mouseRef.current.ty;

      if (tx > -5000) {
        mouseRef.current.x += (tx - mx) * 0.06;
        mouseRef.current.y += (ty - my) * 0.06;
      } else {
        mouseRef.current.x += (w * 0.5 - mx) * 0.02;
        mouseRef.current.y += (h * 0.38 - my) * 0.02;
      }

      const smoothMX = mx;
      const smoothMY = my;

      const cx = w * 0.5;
      const cy = h * 0.38;
      const fov = Math.max(w, h) * 0.95;

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, w, h);

      // ─── Background halo ───
      const bgGrad = ctx!.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.5);
      bgGrad.addColorStop(0, 'rgba(184,200,216,0.05)');
      bgGrad.addColorStop(0.4, 'rgba(232,225,214,0.02)');
      bgGrad.addColorStop(1, 'transparent');
      ctx!.fillStyle = bgGrad;
      ctx!.fillRect(0, 0, w, h);

      // ─── Update cores ───
      const cores = coresRef.current;
      const baryX = cx + Math.sin(globalT * 0.04) * w * 0.02;
      const baryY = cy + Math.cos(globalT * 0.035) * h * 0.02;

      for (let i = 0; i < cores.length; i++) {
        const core = cores[i];
        // Self rotation
        core.rot[0] += core.rotSpeed[0];
        core.rot[1] += core.rotSpeed[1];
        core.rot[2] += core.rotSpeed[2];

        // Orbital angle — cores orbit the barycenter
        const angle = globalT * core.orbitSpeed + core.orbitPhase;
        // Gentle breathing in orbit distance
        const distMod = core.orbitDist * (1 + Math.sin(globalT * 0.2 + i * 1.2) * 0.06);

        let ox = baryX + Math.cos(angle) * distMod;
        let oy = baryY + Math.sin(angle) * distMod * 0.7;

        // ─── CURSOR GRAVITATIONAL PULL ───
        if (smoothMX > -5000) {
          const dx = smoothMX - ox;
          const dy = smoothMY - oy;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const influenceRadius = Math.max(w, h) * 0.45;

          if (dist < influenceRadius && dist > 1) {
            const force = Math.pow(1 - dist / influenceRadius, 2) * 0.55;
            const nx = dx / dist;
            const ny = dy / dist;
            ox += nx * force * Math.max(w, h) * 0.06;
            oy += ny * force * Math.max(w, h) * 0.06;
          }
        }

        // Secondary wobble — like gravitational waves between cores
        const wobble = Math.sin(globalT * 0.5 + i * 2.1) * maxDim * 0.02;
        const wobbleAngle = globalT * 0.15 + i;
        ox += Math.cos(wobbleAngle) * wobble;
        oy += Math.sin(wobbleAngle) * wobble;

        core.worldPos = V(ox, oy, 100 + Math.sin(globalT * 0.3 + i) * 20);

        // Transform verts
        const tvs = core.geom.verts.map(v => {
          let tv = scale(v, core.scale);
          tv = rotX(tv, core.rot[0]);
          tv = rotY(tv, core.rot[1]);
          tv = rotZ(tv, core.rot[2]);
          return add(tv, core.worldPos);
        });
        core.transformedVerts = tvs;
        core.projectedVerts = tvs.map(v => project(v, cx, cy, fov));
      }

      // ─── Draw ambient motes ───
      const motes = motesRef.current;
      for (const mote of motes) {
        mote.x += mote.vx + Math.sin(globalT * 0.3 + mote.phase) * 0.2;
        mote.y += mote.vy + Math.cos(globalT * 0.25 + mote.phase * 1.3) * 0.2;
        const spread = Math.max(w, h) * 0.8;
        if (Math.abs(mote.x) > spread) mote.x *= -0.95;
        if (Math.abs(mote.y) > spread) mote.y *= -0.95;

        const [sx, sy, depth] = project(V(mote.x, mote.y, mote.z), cx, cy, fov);
        if (sx > -20 && sx < w + 20 && sy > -20 && sy < h + 20) {
          const pulse = Math.sin(globalT * 0.7 + mote.phase) * 0.3 + 0.7;
          const alpha = mote.alpha * depth * pulse;
          ctx!.beginPath();
          ctx!.arc(sx, sy, mote.size * depth * 1.8, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(232,225,214,${alpha})`;
          ctx!.fill();
        }
      }

      // ─── Draw energy flow arcs between cores ───
      for (let i = 0; i < cores.length; i++) {
        for (let j = i + 1; j < cores.length; j++) {
          const a = cores[i].worldPos;
          const b = cores[j].worldPos;
          // Draw subtle curved arcs
          const midX = (a[0] + b[0]) * 0.5;
          const midY = (a[1] + b[1]) * 0.5;
          const dist = Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2);
          const arcHeight = dist * 0.15;

          // Arc perpendicular to the line between cores
          const dx = b[0] - a[0];
          const dy = b[1] - a[1];
          const arcCx = midX - dy / dist * arcHeight;
          const arcCy = midY + dx / dist * arcHeight;

          const [sax, say] = project(a, cx, cy, fov);
          const [sbx, sby] = project(b, cx, cy, fov);
          const [scx, scy] = project(V(arcCx, arcCy, a[2] * 0.7 + b[2] * 0.3), cx, cy, fov);

          // Pulsing arc
          const arcPulse = Math.sin(globalT * 0.8 + i + j) * 0.3 + 0.7;
          ctx!.beginPath();
          ctx!.moveTo(sax, say);
          ctx!.quadraticCurveTo(scx, scy, sbx, sby);
          ctx!.strokeStyle = `rgba(232,225,214,${0.04 + arcPulse * 0.04})`;
          ctx!.lineWidth = 0.8;
          ctx!.setLineDash([3, 12]);
          ctx!.lineDashOffset = -globalT * 30;
          ctx!.stroke();
          ctx!.setLineDash([]);

          // Brighter inner arc
          ctx!.beginPath();
          ctx!.moveTo(sax, say);
          ctx!.quadraticCurveTo(scx, scy, sbx, sby);
          ctx!.strokeStyle = `rgba(184,200,216,${0.03 + arcPulse * 0.03})`;
          ctx!.lineWidth = 0.4;
          ctx!.setLineDash([1, 18]);
          ctx!.lineDashOffset = -globalT * 45 + 8;
          ctx!.stroke();
          ctx!.setLineDash([]);
        }
      }

      // ─── Draw flow particles ───
      const flows = flowsRef.current;
      for (const fp of flows) {
        fp.progress += fp.speed;
        if (fp.progress > 1) fp.progress = 0;

        const a = cores[fp.fromCore].worldPos;
        const b = cores[fp.toCore].worldPos;
        const midX = (a[0] + b[0]) * 0.5;
        const midY = (a[1] + b[1]) * 0.5;
        const dist = Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2);
        const arcHeight = dist * 0.12;
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const arcCx = midX - dy / (dist || 1) * arcHeight;
        const arcCy = midY + dx / (dist || 1) * arcHeight;

        const t = fp.progress;
        const px = (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * arcCx + t * t * b[0];
        const py = (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * arcCy + t * t * b[1];
        const pz = lerp(lerp(a[2], (a[2] + b[2]) * 0.5, t), b[2], t);

        const [sx, sy, depth] = project(V(px, py, pz), cx, cy, fov);
        if (sx > -10 && sx < w + 10 && sy > -10 && sy < h + 10) {
          const pulse = Math.sin(globalT * 1.2 + fp.phase) * 0.3 + 0.7;
          const alpha = fp.alpha * depth * pulse;

          // Glow
          const g = ctx!.createRadialGradient(sx, sy, 0, sx, sy, fp.size * 3 * depth);
          g.addColorStop(0, `rgba(232,225,214,${alpha * 0.6})`);
          g.addColorStop(1, 'transparent');
          ctx!.fillStyle = g;
          ctx!.beginPath();
          ctx!.arc(sx, sy, fp.size * 3 * depth, 0, Math.PI * 2);
          ctx!.fill();

          // Core dot
          ctx!.beginPath();
          ctx!.arc(sx, sy, fp.size * 0.6 * depth, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(255,255,255,${alpha})`;
          ctx!.fill();
        }
      }

      // ─── Draw cores (sorted by depth) ───
      const coreItems = cores.map((core, idx) => {
        const avgDepth = core.projectedVerts.reduce((s, v) => s + v[2], 0) / core.projectedVerts.length;
        return { core, idx, avgDepth };
      });
      coreItems.sort((a, b) => a.avgDepth - b.avgDepth);

      for (const { core, idx } of coreItems) {
        const pv = core.projectedVerts;
        const tv = core.transformedVerts;
        const faces = core.geom.faces;
        const edges = core.geom.edges;
        const avgDepth = pv.reduce((s, v) => s + v[2], 0) / pv.length;

        // Glow halo
        const glowR = core.scale * 70 * avgDepth;
        const glowAlpha = 0.12 * avgDepth;
        const gHex = core.glowColor;
        const gR = parseInt(gHex.slice(1, 3), 16);
        const gG = parseInt(gHex.slice(3, 5), 16);
        const gB = parseInt(gHex.slice(5, 7), 16);
        const glowCxG = pv.reduce((s, v) => s + v[0], 0) / pv.length;
        const glowCyG = pv.reduce((s, v) => s + v[1], 0) / pv.length;
        const glow = ctx!.createRadialGradient(glowCxG, glowCyG, glowR * 0.25, glowCxG, glowCyG, glowR);
        glow.addColorStop(0, `rgba(${gR},${gG},${gB},${glowAlpha})`);
        glow.addColorStop(1, 'transparent');
        ctx!.fillStyle = glow;
        ctx!.fillRect(0, 0, w, h);

        // Distance from cursor to this core (for interaction pulse)
        let cursorProximity = 0;
        if (smoothMX > -5000) {
          const cdx = smoothMX - core.worldPos[0];
          const cdy = smoothMY - core.worldPos[1];
          const cd = Math.sqrt(cdx * cdx + cdy * cdy);
          const infl = Math.max(w, h) * 0.4;
          if (cd < infl) cursorProximity = Math.pow(1 - cd / infl, 2);
        }

        // Faces
        for (const face of faces) {
          const [i1, i2, i3] = face;
          const v1 = tv[i1], v2 = tv[i2], v3 = tv[i3];
          const e1 = sub(v2, v1), e2 = sub(v3, v1);
          const normal = norm([
            e1[1] * e2[2] - e1[2] * e2[1],
            e1[2] * e2[0] - e1[0] * e2[2],
            e1[0] * e2[1] - e1[1] * e2[0],
          ]);
          const faceCenter = scale(add(add(v1, v2), v3), 1 / 3);
          const toCamera = norm(sub([cx, cy, 300], [faceCenter[0], faceCenter[1], faceCenter[2]]));
          const facing = dot(normal, toCamera);

          if (facing > 0) {
            const lightDir = norm([0.3, 0.5, 0.8]);
            const diffuse = Math.max(0.12, dot(normal, lightDir));
            const faceAlpha = (0.1 + diffuse * 0.18) * (1 + cursorProximity * 0.5);

            ctx!.beginPath();
            ctx!.moveTo(pv[i1][0], pv[i1][1]);
            ctx!.lineTo(pv[i2][0], pv[i2][1]);
            ctx!.lineTo(pv[i3][0], pv[i3][1]);
            ctx!.closePath();

            const hex = core.fillColor;
            const r = parseInt(hex.slice(1, 3), 16);
            const g = parseInt(hex.slice(3, 5), 16);
            const b = parseInt(hex.slice(5, 7), 16);
            ctx!.fillStyle = `rgba(${r},${g},${b},${faceAlpha})`;
            ctx!.fill();
          }
        }

        // Edges
        for (const [i1, i2] of edges) {
          const v1 = tv[i1], v2 = tv[i2];
          const mid = scale(add(v1, v2), 0.5);
          const toCamera = norm(sub([cx, cy, 300], [mid[0], mid[1], mid[2]]));
          const depthFactor = Math.max(0.25, dot(toCamera, [0, 0, 1]));
          const edgeAlpha = (0.35 + depthFactor * 0.45) * (1 + cursorProximity * 0.4);
          const edgeWidth = 0.7 + depthFactor * 1.3 + cursorProximity * 1.5;

          ctx!.beginPath();
          ctx!.moveTo(pv[i1][0], pv[i1][1]);
          ctx!.lineTo(pv[i2][0], pv[i2][1]);
          const eHex = core.strokeColor;
          const er = parseInt(eHex.slice(1, 3), 16);
          const eg = parseInt(eHex.slice(3, 5), 16);
          const eb = parseInt(eHex.slice(5, 7), 16);
          ctx!.strokeStyle = `rgba(${er},${eg},${eb},${edgeAlpha})`;
          ctx!.lineWidth = edgeWidth;
          ctx!.lineCap = 'round';
          ctx!.stroke();
        }

        // Vertex dots
        for (let vi = 0; vi < pv.length; vi++) {
          const vertAlpha = (0.35 + cursorProximity * 0.4) * pv[vi][2];
          const vertR = 1.5 * pv[vi][2] + cursorProximity * 2;
          ctx!.beginPath();
          ctx!.arc(pv[vi][0], pv[vi][1], vertR, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(255,255,255,${vertAlpha})`;
          ctx!.fill();
        }
      }

      // ─── Cursor glow trail ───
      const glows = cursorGlowsRef.current;
      if (smoothMX > -5000) {
        glows.push({ x: smoothMX, y: smoothMY, life: 1, size: 2 + Math.random() * 3 });
        if (glows.length > MAX_CURSOR_GLOWS) glows.splice(0, glows.length - MAX_CURSOR_GLOWS);
      }

      for (let i = glows.length - 1; i >= 0; i--) {
        const cg = glows[i];
        cg.life -= 0.022;
        if (cg.life <= 0) { glows.splice(i, 1); continue; }
        const ca = cg.life * 0.12;
        const tg = ctx!.createRadialGradient(cg.x, cg.y, 0, cg.x, cg.y, cg.size * cg.life * 4);
        tg.addColorStop(0, `rgba(232,225,214,${ca})`);
        tg.addColorStop(1, 'transparent');
        ctx!.fillStyle = tg;
        ctx!.beginPath();
        ctx!.arc(cg.x, cg.y, cg.size * cg.life * 4, 0, Math.PI * 2);
        ctx!.fill();
      }

      // ─── Vignette ───
      const vigGrad = ctx!.createRadialGradient(cx, cy, Math.max(w, h) * 0.3, cx, cy, Math.max(w, h) * 0.85);
      vigGrad.addColorStop(0, 'transparent');
      vigGrad.addColorStop(1, 'rgba(22,42,34,0.55)');
      ctx!.fillStyle = vigGrad;
      ctx!.fillRect(0, 0, w, h);

      // Top-to-bottom blend for header
      const topBlend = ctx!.createLinearGradient(0, 0, 0, h * 0.55);
      topBlend.addColorStop(0, 'rgba(22,42,34,0.50)');
      topBlend.addColorStop(0.3, 'rgba(22,42,34,0.12)');
      topBlend.addColorStop(1, 'transparent');
      ctx!.fillStyle = topBlend;
      ctx!.fillRect(0, 0, w, h * 0.55);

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