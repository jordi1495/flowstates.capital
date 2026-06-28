import { useRef, useEffect, memo } from 'react';

/* ═══════════════════════════════════════════════════════════════════════
   SectorsConstellation3D — 3D crystal polyhedra orbiting a core

   Four distinct geometric wireframe shapes (one per sector) float in 3D
   space around a pulsing central core. Energy streams connect them.
   Cursor creates a gravitational lens — shapes are pulled toward it and
   glow brighter. Rendered with depth sorting for proper occlusion.

   Unique among all hero animations — wireframe polyhedra, sector theme.
   ═══════════════════════════════════════════════════════════════════════ */

/* ── Types ── */
type V3 = [number, number, number];

interface Polyhedron {
  vertices: V3[];
  edges: [number, number][];
  faces: number[][];  // indices for face fill
}

interface ShapeState {
  def: Polyhedron;
  orbitAngle: number;
  orbitSpeed: number;
  orbitRadius: number;
  orbitHeight: number;
  orbitTilt: number;
  selfRotationX: number;
  selfRotationY: number;
  selfSpeedX: number;
  selfSpeedY: number;
  size: number;
  hue: number;
  pulse: number;       // cursor proximity glow
  currentX: number;
  currentY: number;
}

interface EnergyPacket {
  fromShape: number;   // -1 = core
  toShape: number;
  progress: number;
  speed: number;
  size: number;
  alpha: number;
  phase: number;
}

interface AmbientStar {
  pos: V3;
  size: number;
  alpha: number;
  phase: number;
}

/* ── 3D Math ── */
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale = (v: V3, s: number): V3 => [v[0] * s, v[1] * s, v[2] * s];
const len = (v: V3): number => Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
const norm = (v: V3): V3 => { const l = len(v); return l > 0.0001 ? scale(v, 1 / l) : [0, 0, 0]; };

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

function project(v: V3, cx: number, cy: number, fov: number): [number, number, number] {
  const s = fov / (fov + v[2]);
  return [cx + v[0] * s, cy - v[1] * s, s];
}

/* ── Polyhedra Definitions ── */

// Octahedron — clean, structural (Real Estate)
const octahedron: Polyhedron = (() => {
  const v: V3[] = [
    [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1],
  ];
  const e: [number, number][] = [];
  for (let i = 0; i < v.length; i++) {
    for (let j = i + 1; j < v.length; j++) {
      if (len(sub(v[i], v[j])) < 2.1) e.push([i, j]);
    }
  }
  const f: number[][] = [
    [0, 2, 4], [0, 4, 3], [0, 3, 5], [0, 5, 2],
    [1, 2, 4], [1, 4, 3], [1, 3, 5], [1, 5, 2],
  ];
  return { vertices: v, edges: e, faces: f };
})();

// Icosahedron — complex, networked (AI)
const icosahedron: Polyhedron = (() => {
  const phi = (1 + Math.sqrt(5)) / 2;
  const v: V3[] = [
    [0, 1, phi], [0, -1, phi], [0, 1, -phi], [0, -1, -phi],
    [1, phi, 0], [-1, phi, 0], [1, -phi, 0], [-1, -phi, 0],
    [phi, 0, 1], [-phi, 0, 1], [phi, 0, -1], [-phi, 0, -1],
  ].map(p => norm(p as V3));
  const e: [number, number][] = [];
  for (let i = 0; i < v.length; i++) {
    for (let j = i + 1; j < v.length; j++) {
      const d = len(sub(v[i], v[j]));
      if (d < 1.3) e.push([i, j]);
    }
  }
  const f: number[][] = [];
  for (let i = 0; i < v.length; i++) {
    for (let j = i + 1; j < v.length; j++) {
      for (let k = j + 1; k < v.length; k++) {
        const d01 = len(sub(v[i], v[j]));
        const d02 = len(sub(v[i], v[k]));
        const d12 = len(sub(v[j], v[k]));
        if (d01 < 1.3 && d02 < 1.3 && d12 < 1.3) f.push([i, j, k]);
      }
    }
  }
  return { vertices: v, edges: e, faces: f };
})();

// Cuboctahedron — balanced, precious (Asset Management)
const cuboctahedron: Polyhedron = (() => {
  const v: V3[] = [
    [1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1],
    [1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0],
    [0, 1, 1], [0, 1, -1], [0, -1, 1], [0, -1, -1],
  ].map(p => norm(p as V3));
  const e: [number, number][] = [];
  for (let i = 0; i < v.length; i++) {
    for (let j = i + 1; j < v.length; j++) {
      const d = len(sub(v[i], v[j]));
      if (d < 1.25) e.push([i, j]);
    }
  }
  const f: number[][] = [
    [0, 4, 8], [4, 1, 9], [1, 5, 11], [5, 0, 10],
    [2, 6, 8], [6, 3, 9], [3, 7, 11], [7, 2, 10],
    [0, 1, 4], [1, 0, 5], [2, 3, 6], [3, 2, 7],
    [8, 10, 2, 0], [9, 11, 7, 3],
  ];
  return { vertices: v, edges: e, faces: f };
})();

// Torus-knot inspired — organic, flowing (Life Science)
const lifeShape: Polyhedron = (() => {
  const v: V3[] = [];
  const rings = 5;
  const ptsPerRing = 7;
  for (let r = 0; r < rings; r++) {
    const angle = (r / rings) * Math.PI * 2;
    const ringR = 0.65;
    const cx = Math.cos(angle) * 0.5;
    const cy = Math.sin(angle) * 0.5;
    for (let p = 0; p < ptsPerRing; p++) {
      const pa = (p / ptsPerRing) * Math.PI * 2 + angle * 1.5;
      v.push([
        cx + Math.cos(pa) * ringR * (0.6 + 0.4 * Math.sin(angle * 2)),
        cy + Math.sin(pa) * ringR * (0.6 + 0.4 * Math.cos(angle * 2)),
        Math.sin(pa) * ringR * 0.7,
      ]);
    }
  }
  const e: [number, number][] = [];
  for (let r = 0; r < rings; r++) {
    for (let p = 0; p < ptsPerRing; p++) {
      const curr = r * ptsPerRing + p;
      const next = r * ptsPerRing + (p + 1) % ptsPerRing;
      e.push([curr, next]);
      const nextRing = ((r + 1) % rings) * ptsPerRing + p;
      e.push([curr, nextRing]);
    }
  }
  const f: number[][] = [];
  for (let r = 0; r < rings; r++) {
    for (let p = 0; p < ptsPerRing; p++) {
      const a = r * ptsPerRing + p;
      const b = r * ptsPerRing + (p + 1) % ptsPerRing;
      const c = ((r + 1) % rings) * ptsPerRing + (p + 1) % ptsPerRing;
      const d = ((r + 1) % rings) * ptsPerRing + p;
      f.push([a, b, c, d]);
    }
  }
  return { vertices: v, edges: e, faces: f };
})();

/* ── Colors ── */
const GREEN_DEEP = [10, 20, 16] as const;
const GREEN_MID = [22, 42, 34] as const;
const GOLD = { base: [232, 225, 214] as const, bright: [255, 245, 230] as const, dim: [200, 190, 175] as const };
const BLUE = [184, 200, 216] as const;
const BLUE_BRIGHT = [210, 225, 240] as const;
const WHITE = [255, 255, 255] as const;

const SHAPE_HUES = [155, 200, 40, 170]; // green, blue, gold, sage

function rgba(c: readonly number[], a: number): string {
  return `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
}
function hsla(h: number, s: number, l: number, a: number): string {
  return `hsla(${h},${s}%,${l}%,${a.toFixed(3)})`;
}

/* ═══════════════════════════════════════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════════════════════════════════════ */

export default memo(function SectorsConstellation3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -9999, y: -9999, tx: -9999, ty: -9999, px: -9999, py: -9999 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1, animId = 0;
    let globalT = 0;

    /* ── State ── */
    const polyDefs = [octahedron, icosahedron, lifeShape, cuboctahedron];
    const shapes: ShapeState[] = [];
    const energyPackets: EnergyPacket[] = [];
    const stars: AmbientStar[] = [];

    function initScene() {
      shapes.length = 0;
      const cx = w * 0.5;
      const cy = h * 0.4;
      const baseOrbitR = Math.min(w, h) * 0.32;

      for (let i = 0; i < 4; i++) {
        shapes.push({
          def: polyDefs[i],
          orbitAngle: (i / 4) * Math.PI * 2 - Math.PI * 0.15,
          orbitSpeed: 0.06 + i * 0.025,
          orbitRadius: baseOrbitR * (0.75 + i * 0.12),
          orbitHeight: -h * 0.04 + i * h * 0.06,
          orbitTilt: (i - 1.5) * 0.35,
          selfRotationX: Math.random() * Math.PI * 2,
          selfRotationY: Math.random() * Math.PI * 2,
          selfSpeedX: 0.003 + Math.random() * 0.006,
          selfSpeedY: 0.004 + Math.random() * 0.007,
          size: Math.min(w, h) * (0.07 + i * 0.015),
          hue: SHAPE_HUES[i],
          pulse: 0,
          currentX: cx + Math.cos((i / 4) * Math.PI * 2) * baseOrbitR,
          currentY: cy + Math.sin((i / 4) * Math.PI * 2) * baseOrbitR * 0.4,
        });
      }

      // Energy packets
      energyPackets.length = 0;
      for (let i = 0; i < 120; i++) {
        const fromCore = Math.random() > 0.5;
        energyPackets.push({
          fromShape: fromCore ? -1 : Math.floor(Math.random() * 4),
          toShape: fromCore ? Math.floor(Math.random() * 4) : -1,
          progress: Math.random(),
          speed: 0.002 + Math.random() * 0.008,
          size: 0.6 + Math.random() * 2,
          alpha: 0.2 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2,
        });
      }

      // Ambient stars
      stars.length = 0;
      for (let i = 0; i < 60; i++) {
        stars.push({
          pos: [(Math.random() - 0.5) * w * 1.4, (Math.random() - 0.5) * h * 1.4, 20 + Math.random() * 120],
          size: 0.3 + Math.random() * 2,
          alpha: 0.06 + Math.random() * 0.2,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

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

    resize();
    window.addEventListener('resize', resize);

    /* ── Mouse ── */
    function onMove(e: MouseEvent) {
      const rect = canvas!.getBoundingClientRect();
      mouseRef.current.tx = e.clientX - rect.left;
      mouseRef.current.ty = e.clientY - rect.top;
    }
    function onLeave() {
      mouseRef.current.tx = -9999;
      mouseRef.current.ty = -9999;
    }
    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('mouseleave', onLeave);

    /* ── Render ── */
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
        mouseRef.current.y += (h * 0.45 - my) * 0.015;
      }

      const smoothMX = mx;
      const smoothMY = my;

      const cx = w * 0.5;
      const cy = h * 0.38;
      const fov = Math.max(w, h) * 0.85;
      const t = globalT;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      /* ── Background: deep green space ── */
      ctx.fillStyle = rgba(GREEN_DEEP, 0.75);
      ctx.fillRect(0, 0, w, h);

      // Large nebula glows
      for (let i = 0; i < 3; i++) {
        const nx = cx + Math.sin(t * 0.08 + i * 2.1) * w * 0.25;
        const ny = cy + Math.cos(t * 0.06 + i * 1.7) * h * 0.2;
        const nr = Math.min(w, h) * (0.35 + i * 0.12);
        const ng = ctx.createRadialGradient(nx, ny, 0, nx, ny, nr);
        ng.addColorStop(0, `rgba(22,42,34,${0.18 + Math.sin(t * 0.15 + i) * 0.06})`);
        ng.addColorStop(0.5, `rgba(15,30,22,${0.08})`);
        ng.addColorStop(1, 'transparent');
        ctx.fillStyle = ng;
        ctx.fillRect(0, 0, w, h);
      }

      /* ── Ambient stars ── */
      for (const star of stars) {
        const [sx, sy, sz] = project(star.pos, cx, cy, fov);
        if (sx < -30 || sx > w + 30 || sy < -30 || sy > h + 30) continue;
        const pulse = Math.sin(t * 0.5 + star.phase) * 0.35 + 0.65;
        const alpha = star.alpha * sz * pulse;
        const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, star.size * 4 * sz);
        sg.addColorStop(0, rgba(BLUE, alpha));
        sg.addColorStop(1, 'transparent');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sx, sy, star.size * 4 * sz, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(sx, sy, star.size * 0.5 * sz, 0, Math.PI * 2);
        ctx.fillStyle = rgba(GOLD.bright, alpha * 0.8);
        ctx.fill();
      }

      /* ── Update shape positions ── */
      const shapeScreen: { x: number; y: number; depth: number; shape: ShapeState; rotatedVerts: V3[] }[] = [];

      for (const shape of shapes) {
        shape.orbitAngle += shape.orbitSpeed * 0.008;
        if (shape.orbitAngle > Math.PI * 2) shape.orbitAngle -= Math.PI * 2;

        shape.selfRotationX += shape.selfSpeedX;
        shape.selfRotationY += shape.selfSpeedY;

        // Orbit position
        const ox = cx + Math.cos(shape.orbitAngle) * shape.orbitRadius;
        const oy = cy + shape.orbitHeight + Math.sin(shape.orbitAngle) * shape.orbitRadius * 0.35;

        // Cursor influence
        let cursorForce = 0;
        let cursorDirX = 0, cursorDirY = 0;
        if (smoothMX > -5000) {
          const dx = smoothMX - ox;
          const dy = smoothMY - oy;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const maxDist = shape.orbitRadius * 2;
          if (dist < maxDist && dist > 1) {
            cursorForce = Math.pow(1 - dist / maxDist, 2);
            cursorDirX = dx / dist;
            cursorDirY = dy / dist;
          }
        }

        // Apply cursor pull
        const pullStrength = cursorForce * shape.orbitRadius * 0.2;
        const sx = ox + cursorDirX * pullStrength;
        const sy = oy + cursorDirY * pullStrength;
        shape.currentX += (sx - shape.currentX) * 0.1;
        shape.currentY += (sy - shape.currentY) * 0.1;
        shape.pulse += (cursorForce - shape.pulse) * 0.1;

        // Rotate vertices
        const rotatedVerts: V3[] = shape.def.vertices.map(v => {
          let rv: V3 = [...v];
          rv = rotX(rv, shape.selfRotationX);
          rv = rotY(rv, shape.selfRotationY);
          rv = rotZ(rv, t * 0.15 + shape.orbitAngle * 0.3);
          rv = scale(rv, shape.size);
          return rv;
        });

        // Project center for depth sorting
        const [pcx, pcy, pdepth] = project([0, 0, 0], shape.currentX, shape.currentY, fov);

        shapeScreen.push({
          x: shape.currentX,
          y: shape.currentY,
          depth: pdepth,
          shape,
          rotatedVerts,
        });
      }

      // Sort shapes back to front
      shapeScreen.sort((a, b) => b.depth - a.depth);

      /* ── Draw connecting energy streams (behind shapes) ── */
      for (const ss of shapeScreen) {
        // Curved stream from core to shape
        const midX = (cx + ss.x) / 2 + Math.sin(t * 0.5 + ss.shape.orbitAngle) * ss.shape.orbitRadius * 0.15;
        const midY = (cy + ss.y) / 2 + Math.cos(t * 0.45 + ss.shape.orbitAngle) * ss.shape.orbitRadius * 0.12;

        // Dashed outer stream
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.quadraticCurveTo(midX, midY, ss.x, ss.y);
        ctx.setLineDash([3, 10 + ss.shape.orbitAngle * 3]);
        ctx.lineDashOffset = -t * 25;
        ctx.strokeStyle = hsla(ss.shape.hue, 22, 65, 0.07 + ss.shape.pulse * 0.06);
        ctx.lineWidth = 0.6;
        ctx.stroke();
        ctx.setLineDash([]);

        // Brighter inner stream
        ctx.beginPath();
        const midX2 = (cx + ss.x) / 2 + Math.sin(t * 0.4 + ss.shape.orbitAngle + 2) * ss.shape.orbitRadius * 0.08;
        const midY2 = (cy + ss.y) / 2 + Math.cos(t * 0.35 + ss.shape.orbitAngle + 2) * ss.shape.orbitRadius * 0.06;
        ctx.moveTo(cx, cy);
        ctx.quadraticCurveTo(midX2, midY2, ss.x, ss.y);
        ctx.setLineDash([1, 14]);
        ctx.lineDashOffset = -t * 35 + ss.shape.orbitAngle * 8;
        ctx.strokeStyle = hsla(ss.shape.hue, 20, 75, 0.05 + ss.shape.pulse * 0.04);
        ctx.lineWidth = 0.4;
        ctx.stroke();
        ctx.setLineDash([]);
      }

      /* ── Energy packets flowing along streams ── */
      for (const ep of energyPackets) {
        ep.progress += ep.speed;
        if (ep.progress > 1) ep.progress = 0;

        let sx: number, sy: number, ex: number, ey: number;
        if (ep.fromShape === -1) {
          sx = cx; sy = cy;
          const ss = shapeScreen.find(s => shapes.indexOf(s.shape) === ep.toShape);
          if (!ss) continue;
          ex = ss.x; ey = ss.y;
        } else if (ep.toShape === -1) {
          ex = cx; ey = cy;
          const ss = shapeScreen.find(s => shapes.indexOf(s.shape) === ep.fromShape);
          if (!ss) continue;
          sx = ss.x; sy = ss.y;
        } else {
          continue;
        }

        const midX = (sx + ex) / 2 + Math.sin(t * 0.5 + ep.phase) * Math.abs(ex - sx) * 0.15;
        const midY = (sy + ey) / 2 + Math.cos(t * 0.45 + ep.phase) * Math.abs(ey - sy) * 0.12;
        const pt = ep.progress;
        const px = (1 - pt) * (1 - pt) * sx + 2 * (1 - pt) * pt * midX + pt * pt * ex;
        const py = (1 - pt) * (1 - pt) * sy + 2 * (1 - pt) * pt * midY + pt * pt * ey;

        const pulse = Math.sin(t * 1.2 + ep.phase) * 0.3 + 0.7;
        const alpha = ep.alpha * pulse;

        const pg = ctx.createRadialGradient(px, py, 0, px, py, ep.size * 3);
        pg.addColorStop(0, rgba(GOLD.bright, alpha * 0.6));
        pg.addColorStop(1, 'transparent');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(px, py, ep.size * 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(px, py, ep.size * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = rgba(WHITE, alpha);
        ctx.fill();
      }

      /* ── Draw shapes ── */
      for (const ss of shapeScreen) {
        const { shape, rotatedVerts, x, y } = ss;
        const cp = shape.pulse;
        const edgeAlpha = 0.35 + cp * 0.4;
        const faceAlpha = 0.04 + cp * 0.06;
        const glowAlpha = 0.12 + cp * 0.2;

        // Project all vertices
        const projected: [number, number, number][] = rotatedVerts.map(v => {
          const p = add(v, [0, 0, 0]);
          const [px, py, ps] = project(p, x, y, fov);
          return [px, py, ps];
        });

        // Outer glow aura
        const avgDepth = projected.reduce((s, p) => s + p[2], 0) / projected.length;
        const glowR = shape.size * 2.5 * avgDepth * (1 + cp);
        const outerGlow = ctx.createRadialGradient(x, y, 0, x, y, glowR);
        outerGlow.addColorStop(0, rgba(BLUE_BRIGHT, glowAlpha));
        outerGlow.addColorStop(0.5, rgba(BLUE, glowAlpha * 0.5));
        outerGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = outerGlow;
        ctx.beginPath();
        ctx.arc(x, y, glowR, 0, Math.PI * 2);
        ctx.fill();

        // Face fills (depth-sorted for this shape)
        const faceDepths = shape.def.faces.map((face, fi) => {
          const center: V3 = [0, 0, 0];
          for (const vi of face) {
            center[0] += rotatedVerts[vi][0];
            center[1] += rotatedVerts[vi][1];
            center[2] += rotatedVerts[vi][2];
          }
          center[0] /= face.length;
          center[1] /= face.length;
          center[2] /= face.length;
          const [_, __, cz] = project(center, x, y, fov);
          return { fi, depth: cz };
        });
        faceDepths.sort((a, b) => b.depth - a.depth);

        for (const { fi } of faceDepths) {
          const face = shape.def.faces[fi];
          if (face.length < 3) continue;

          ctx.beginPath();
          const [fx0, fy0] = projected[face[0]];
          ctx.moveTo(fx0, fy0);
          for (let vi = 1; vi < face.length; vi++) {
            const [fvx, fvy] = projected[face[vi]];
            ctx.lineTo(fvx, fvy);
          }
          ctx.closePath();
          ctx.fillStyle = hsla(shape.hue, 18, 50, faceAlpha);
          ctx.fill();
        }

        // Edges
        for (const [ei, ej] of shape.def.edges) {
          const [eix, eiy] = projected[ei];
          const [ejx, ejy] = projected[ej];

          if (eix < -50 && ejx < -50) continue;
          if (eix > w + 50 && ejx > w + 50) continue;
          if (eiy < -50 && ejy < -50) continue;
          if (eiy > h + 50 && ejy > h + 50) continue;

          // Glow edge
          ctx.beginPath();
          ctx.moveTo(eix, eiy);
          ctx.lineTo(ejx, ejy);
          ctx.strokeStyle = rgba(BLUE_BRIGHT, edgeAlpha * 0.35);
          ctx.lineWidth = 2 + cp * 2;
          ctx.lineCap = 'round';
          ctx.stroke();

          // Main edge
          ctx.beginPath();
          ctx.moveTo(eix, eiy);
          ctx.lineTo(ejx, ejy);
          const hue = shape.hue;
          ctx.strokeStyle = hsla(hue, 20, 70, edgeAlpha);
          ctx.lineWidth = 1 + cp;
          ctx.lineCap = 'round';
          ctx.stroke();

          // Inner bright line
          ctx.beginPath();
          ctx.moveTo(eix, eiy);
          ctx.lineTo(ejx, ejy);
          ctx.strokeStyle = rgba(WHITE, edgeAlpha * 0.25);
          ctx.lineWidth = 0.3;
          ctx.stroke();
        }

        // Vertex dots
        for (const [vx, vy] of projected) {
          if (vx < -10 || vx > w + 10 || vy < -10 || vy > h + 10) continue;
          const vg = ctx.createRadialGradient(vx, vy, 0, vx, vy, 2.5 + cp * 3);
          vg.addColorStop(0, rgba(GOLD.bright, 0.6 + cp * 0.3));
          vg.addColorStop(1, 'transparent');
          ctx.fillStyle = vg;
          ctx.beginPath();
          ctx.arc(vx, vy, 2.5 + cp * 3, 0, Math.PI * 2);
          ctx.fill();

          ctx.beginPath();
          ctx.arc(vx, vy, 0.7, 0, Math.PI * 2);
          ctx.fillStyle = rgba(WHITE, 0.7 + cp * 0.25);
          ctx.fill();
        }
      }

      /* ── Central core ── */
      const corePulse = Math.sin(t * 0.35) * 0.2 + 0.8;
      const coreR = Math.min(w, h) * 0.05 * corePulse;

      // Massive outer glow
      const co = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 14);
      co.addColorStop(0, 'rgba(232,225,214,0.1)');
      co.addColorStop(0.15, 'rgba(184,200,216,0.06)');
      co.addColorStop(0.4, 'rgba(22,42,34,0.04)');
      co.addColorStop(1, 'transparent');
      ctx.fillStyle = co;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * 14, 0, Math.PI * 2);
      ctx.fill();

      // Mid glow
      const cm = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 5);
      cm.addColorStop(0, 'rgba(255,245,230,0.22)');
      cm.addColorStop(0.3, 'rgba(232,225,214,0.12)');
      cm.addColorStop(0.7, 'rgba(184,200,216,0.05)');
      cm.addColorStop(1, 'transparent');
      ctx.fillStyle = cm;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * 5, 0, Math.PI * 2);
      ctx.fill();

      // Core body
      const cb = ctx.createRadialGradient(cx - coreR * 0.2, cy - coreR * 0.2, 0, cx, cy, coreR);
      cb.addColorStop(0, 'rgba(255,250,240,0.9)');
      cb.addColorStop(0.4, 'rgba(232,225,214,0.7)');
      cb.addColorStop(1, 'rgba(184,200,216,0.25)');
      ctx.fillStyle = cb;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
      ctx.fill();

      // Inner spark
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fill();

      /* ── Cursor star ── */
      if (smoothMX > -5000) {
        // Outer aura
        const ca = ctx.createRadialGradient(smoothMX, smoothMY, 0, smoothMX, smoothMY, 40);
        ca.addColorStop(0, rgba(BLUE_BRIGHT, 0.18));
        ca.addColorStop(0.5, rgba(BLUE, 0.06));
        ca.addColorStop(1, 'transparent');
        ctx.fillStyle = ca;
        ctx.beginPath();
        ctx.arc(smoothMX, smoothMY, 40, 0, Math.PI * 2);
        ctx.fill();

        // Four-pointed star
        const starR = 7;
        const points: [number, number][] = [];
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + Math.PI * 0.12;
          points.push([Math.cos(a) * starR, Math.sin(a) * starR]);
        }
        ctx.beginPath();
        ctx.moveTo(smoothMX + points[0][0], smoothMY + points[0][1]);
        for (let i = 1; i < 4; i++) {
          const mid = [
            (points[i][0] + points[(i + 1) % 4][0]) * 0.25,
            (points[i][1] + points[(i + 1) % 4][1]) * 0.25,
          ];
          ctx.lineTo(smoothMX + mid[0], smoothMY + mid[1]);
          ctx.lineTo(smoothMX + points[i][0], smoothMY + points[i][1]);
        }
        ctx.closePath();
        ctx.fillStyle = rgba(BLUE_BRIGHT, 0.8);
        ctx.shadowColor = rgba(BLUE, 0.6);
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Center dot
        ctx.beginPath();
        ctx.arc(smoothMX, smoothMY, 2, 0, Math.PI * 2);
        ctx.fillStyle = rgba(WHITE, 0.9);
        ctx.fill();
      }

      /* ── Vignette ── */
      const vig = ctx.createRadialGradient(cx, cy, Math.max(w, h) * 0.3, cx, cy, Math.max(w, h) * 0.9);
      vig.addColorStop(0, 'transparent');
      vig.addColorStop(1, 'rgba(10,20,16,0.55)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      /* ── Top blend for text readability ── */
      const topBlend = ctx.createLinearGradient(0, 0, 0, h * 0.6);
      topBlend.addColorStop(0, 'rgba(22,42,34,0.55)');
      topBlend.addColorStop(0.3, 'rgba(22,42,34,0.18)');
      topBlend.addColorStop(1, 'transparent');
      ctx.fillStyle = topBlend;
      ctx.fillRect(0, 0, w, h * 0.6);

      animId = requestAnimationFrame(render);
    }

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('mouseleave', onLeave);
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