import { useRef, useEffect, memo } from 'react';

// ═══════════════════════════════════════════════════════════════════════════
// 3D VECTOR MATH
// ═══════════════════════════════════════════════════════════════════════════

type Vec3 = [number, number, number];

const V = (x: number, y: number, z: number): Vec3 => [x, y, z];
const add = (a: Vec3, b: Vec3): Vec3 => [a[0]+b[0], a[1]+b[1], a[2]+b[2]];
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
const scale = (v: Vec3, s: number): Vec3 => [v[0]*s, v[1]*s, v[2]*s];
const dot = (a: Vec3, b: Vec3): number => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const len = (v: Vec3): number => Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2]);
const norm = (v: Vec3): Vec3 => { const l = len(v); return l > 0.0001 ? scale(v, 1/l) : v; };
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1]*b[2] - a[2]*b[1],
  a[2]*b[0] - a[0]*b[2],
  a[0]*b[1] - a[1]*b[0],
];

function rotX(v: Vec3, a: number): Vec3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [v[0], v[1]*c - v[2]*s, v[1]*s + v[2]*c];
}
function rotY(v: Vec3, a: number): Vec3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [v[0]*c + v[2]*s, v[1], -v[0]*s + v[2]*c];
}
function rotZ(v: Vec3, a: number): Vec3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [v[0]*c - v[1]*s, v[0]*s + v[1]*c, v[2]];
}

function project(v: Vec3, cx: number, cy: number, fov: number): [number, number, number] {
  const s = fov / (fov + v[2]);
  return [cx + v[0] * s, cy - v[1] * s, s];
}

// ═══════════════════════════════════════════════════════════════════════════
// POLYGON GENERATOR
// ═══════════════════════════════════════════════════════════════════════════

function makePolygonVerts(sides: number, r: number): [number, number][] {
  const verts: [number, number][] = [];
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2 - Math.PI / 2;
    verts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return verts;
}

// ═══════════════════════════════════════════════════════════════════════════
// PRISM DEFINITION
// ═══════════════════════════════════════════════════════════════════════════

interface PrismDef {
  sides: number;
  radius: number;
  height: number;
  pos: Vec3;
  rot: Vec3;
  rotSpeed: Vec3;
  bobPhase: number;
  bobSpeed: number;
  bobAmp: number;
  hueShift: number;
  lightBoost: number;
  floatRadius: number;
  floatSpeed: number;
  floatPhase: number;
}

interface Face3D {
  verts: Vec3[];
  centroid: Vec3;
  normal: Vec3;
  type: 'top' | 'bottom' | 'side';
}

function getPrismWorldData(def: PrismDef, time: number): { faces: Face3D[]; center: Vec3 } {
  const base2D = makePolygonVerts(def.sides, def.radius);
  const n = def.sides;
  const hh = def.height / 2;

  const floatX = Math.cos(time * def.floatSpeed + def.floatPhase) * def.floatRadius;
  const floatY = Math.sin(time * def.bobSpeed + def.bobPhase) * def.bobAmp;
  const floatZ = Math.sin(time * def.floatSpeed * 0.7 + def.floatPhase + 1) * def.floatRadius * 0.6;
  const worldCenter: Vec3 = add(def.pos, V(floatX, floatY, floatZ));

  const localVerts: Vec3[] = [];
  for (const [vx, vz] of base2D) localVerts.push(V(vx, hh, vz));
  for (const [vx, vz] of base2D) localVerts.push(V(vx, -hh, vz));

  const worldVerts = localVerts.map(v => {
    let tv = rotZ(v, def.rot[2]);
    tv = rotY(tv, def.rot[1]);
    tv = rotX(tv, def.rot[0]);
    return add(tv, worldCenter);
  });

  const faces: Face3D[] = [];

  // Top face
  {
    const fv = [];
    for (let i = 0; i < n; i++) fv.push(worldVerts[i]);
    const c = fv.reduce((acc, v) => add(acc, scale(v, 1/n)), V(0,0,0));
    faces.push({ verts: fv, centroid: c, normal: V(0,1,0), type: 'top' });
  }

  // Bottom face
  {
    const fv: Vec3[] = [];
    for (let i = n - 1; i >= 0; i--) fv.push(worldVerts[n + i]);
    const c = fv.reduce((acc, v) => add(acc, scale(v, 1/n)), V(0,0,0));
    faces.push({ verts: fv, centroid: c, normal: V(0,-1,0), type: 'bottom' });
  }

  // Side faces
  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n;
    const fv = [worldVerts[i], worldVerts[next], worldVerts[n + next], worldVerts[n + i]];
    const c = fv.reduce((acc, v) => add(acc, scale(v, 0.25)), V(0,0,0));
    const e1 = sub(fv[1], fv[0]);
    const e2 = sub(fv[3], fv[0]);
    const nrm = norm(cross(e1, e2));
    faces.push({ verts: fv, centroid: c, normal: nrm, type: 'side' });
  }

  return { faces, center: worldCenter };
}

// ═══════════════════════════════════════════════════════════════════════════
// GREEN COLOR HELPERS
// ═══════════════════════════════════════════════════════════════════════════

function greenRGB(t: number, lightness: number): [number, number, number] {
  const r = Math.round(13 + t * 61);
  const g = Math.round(40 + t * 182);
  const b = Math.round(24 + t * 104);
  const l = Math.min(1, lightness);
  return [
    Math.round(r + (255 - r) * l * 0.4),
    Math.round(g + (255 - g) * l * 0.4),
    Math.round(b + (255 - b) * l * 0.4),
  ];
}

function rgbaStr(rgb: [number, number, number], alpha: number): string {
  return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`;
}

// ═══════════════════════════════════════════════════════════════════════════
// COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

export default memo(function PortfolioPrismScene3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ tx: 0, ty: 0, x: 0.5, y: 0.5 });
  const prismsRef = useRef<PrismDef[]>([]);
  const particlesRef = useRef<Vec3[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1;
    let animId = 0;
    let t = 0;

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
      const rScale = maxDim * 0.09;

      prismsRef.current = [
        { sides: 6, radius: rScale * 1.3, height: rScale * 3.2, pos: V(0, maxDim * 0.01, 80), rot: V(0.15, 0.2, 0), rotSpeed: V(0.002, 0.003, 0.001), bobPhase: 0, bobSpeed: 0.35, bobAmp: maxDim * 0.025, hueShift: 0.5, lightBoost: 0.35, floatRadius: maxDim * 0.02, floatSpeed: 0.25, floatPhase: 0 },
        { sides: 4, radius: rScale * 1.0, height: rScale * 2.5, pos: V(-maxDim * 0.22, maxDim * 0.04, 70), rot: V(0.3, -0.1, 0.5), rotSpeed: V(-0.003, 0.004, 0.002), bobPhase: 1.2, bobSpeed: 0.45, bobAmp: maxDim * 0.02, hueShift: 0.3, lightBoost: 0.25, floatRadius: maxDim * 0.03, floatSpeed: 0.3, floatPhase: 1.5 },
        { sides: 3, radius: rScale * 1.15, height: rScale * 2.8, pos: V(maxDim * 0.2, -maxDim * 0.06, 75), rot: V(-0.2, 0.4, -0.3), rotSpeed: V(0.004, -0.002, 0.003), bobPhase: 2.5, bobSpeed: 0.4, bobAmp: maxDim * 0.022, hueShift: 0.6, lightBoost: 0.4, floatRadius: maxDim * 0.025, floatSpeed: 0.35, floatPhase: 3.0 },
        { sides: 5, radius: rScale * 0.9, height: rScale * 2.2, pos: V(-maxDim * 0.14, -maxDim * 0.12, 65), rot: V(0.1, -0.3, 0.2), rotSpeed: V(-0.002, 0.005, -0.001), bobPhase: 3.8, bobSpeed: 0.5, bobAmp: maxDim * 0.018, hueShift: 0.4, lightBoost: 0.3, floatRadius: maxDim * 0.02, floatSpeed: 0.28, floatPhase: 4.5 },
        { sides: 8, radius: rScale * 0.85, height: rScale * 2.6, pos: V(maxDim * 0.12, maxDim * 0.1, 72), rot: V(-0.15, 0.1, -0.4), rotSpeed: V(0.003, -0.004, 0.002), bobPhase: 5.0, bobSpeed: 0.38, bobAmp: maxDim * 0.024, hueShift: 0.55, lightBoost: 0.35, floatRadius: maxDim * 0.022, floatSpeed: 0.32, floatPhase: 5.5 },
        { sides: 4, radius: rScale * 0.75, height: rScale * 3.5, pos: V(-maxDim * 0.28, maxDim * 0.14, 60), rot: V(0.5, 0.2, 0.1), rotSpeed: V(0.001, -0.003, 0.004), bobPhase: 6.3, bobSpeed: 0.42, bobAmp: maxDim * 0.028, hueShift: 0.7, lightBoost: 0.45, floatRadius: maxDim * 0.015, floatSpeed: 0.22, floatPhase: 6.0 },
        { sides: 6, radius: rScale * 1.0, height: rScale * 2.0, pos: V(maxDim * 0.18, maxDim * 0.15, 68), rot: V(-0.4, -0.15, 0.6), rotSpeed: V(-0.004, 0.003, -0.002), bobPhase: 1.8, bobSpeed: 0.48, bobAmp: maxDim * 0.02, hueShift: 0.35, lightBoost: 0.3, floatRadius: maxDim * 0.028, floatSpeed: 0.33, floatPhase: 2.0 },
        { sides: 3, radius: rScale * 0.7, height: rScale * 2.4, pos: V(-maxDim * 0.32, -maxDim * 0.08, 55), rot: V(0.25, -0.5, -0.2), rotSpeed: V(0.005, 0.002, -0.003), bobPhase: 4.5, bobSpeed: 0.36, bobAmp: maxDim * 0.019, hueShift: 0.25, lightBoost: 0.2, floatRadius: maxDim * 0.02, floatSpeed: 0.38, floatPhase: 1.0 },
        { sides: 5, radius: rScale * 0.8, height: rScale * 2.3, pos: V(maxDim * 0.28, -maxDim * 0.1, 58), rot: V(-0.3, 0.35, 0.15), rotSpeed: V(-0.002, -0.004, 0.003), bobPhase: 2.0, bobSpeed: 0.44, bobAmp: maxDim * 0.026, hueShift: 0.65, lightBoost: 0.38, floatRadius: maxDim * 0.024, floatSpeed: 0.27, floatPhase: 3.5 },
        { sides: 8, radius: rScale * 0.95, height: rScale * 1.9, pos: V(maxDim * 0.04, -maxDim * 0.16, 78), rot: V(0.05, 0.25, -0.1), rotSpeed: V(-0.001, 0.006, 0.001), bobPhase: 5.6, bobSpeed: 0.3, bobAmp: maxDim * 0.016, hueShift: 0.5, lightBoost: 0.35, floatRadius: maxDim * 0.018, floatSpeed: 0.4, floatPhase: 2.5 },
        { sides: 3, radius: rScale * 0.65, height: rScale * 1.7, pos: V(-maxDim * 0.08, maxDim * 0.18, 85), rot: V(-0.5, -0.1, -0.3), rotSpeed: V(0.006, -0.001, 0.004), bobPhase: 3.0, bobSpeed: 0.52, bobAmp: maxDim * 0.014, hueShift: 0.75, lightBoost: 0.5, floatRadius: maxDim * 0.016, floatSpeed: 0.45, floatPhase: 0.5 },
        { sides: 4, radius: rScale * 0.7, height: rScale * 2.1, pos: V(maxDim * 0.08, -maxDim * 0.18, 82), rot: V(0.35, -0.2, 0.25), rotSpeed: V(-0.003, 0.005, -0.002), bobPhase: 0.6, bobSpeed: 0.46, bobAmp: maxDim * 0.02, hueShift: 0.55, lightBoost: 0.4, floatRadius: maxDim * 0.022, floatSpeed: 0.3, floatPhase: 4.0 },
      ];

      const particles: Vec3[] = [];
      const spreadX = maxDim * 0.45;
      const spreadY = maxDim * 0.35;
      for (let i = 0; i < 80; i++) {
        particles.push(V(
          (Math.random() - 0.5) * spreadX * 2,
          (Math.random() - 0.5) * spreadY * 2,
          40 + Math.random() * 120,
        ));
      }
      particlesRef.current = particles;
    }

    function render(time: number) {
      t = time * 0.001;

      const mx = mouseRef.current.tx + (mouseRef.current.x - mouseRef.current.tx) * 0.06;
      const my = mouseRef.current.ty + (mouseRef.current.y - mouseRef.current.ty) * 0.06;
      mouseRef.current.tx = mx;
      mouseRef.current.ty = my;

      const cursorWorldX = (mx - 0.5) * w * 1.2;
      const cursorWorldY = (my - 0.5) * h * 1.2;
      const cx = w / 2;
      const cy = h / 2;
      const fov = Math.max(w, h) * 1.0;

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, w, h);

      // --- Ambient background glow ---
      const bgGrad = ctx!.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.6);
      bgGrad.addColorStop(0, 'rgba(45,138,78,0.06)');
      bgGrad.addColorStop(0.4, 'rgba(22,42,34,0.04)');
      bgGrad.addColorStop(1, 'transparent');
      ctx!.fillStyle = bgGrad;
      ctx!.fillRect(0, 0, w, h);

      // --- Update prism rotations ---
      const prisms = prismsRef.current;
      for (const p of prisms) {
        p.rot[0] += p.rotSpeed[0];
        p.rot[1] += p.rotSpeed[1];
        p.rot[2] += p.rotSpeed[2];
      }

      // --- Compute world data for all prisms ---
      const allPrismData = prisms.map(def => getPrismWorldData(def, t));

      // --- Collect all faces with depth ---
      interface RenderFace {
        face: Face3D;
        prismDef: PrismDef;
        depth: number;
        centerProj: [number, number, number];
      }

      const allFaces: RenderFace[] = [];
      for (let pi = 0; pi < allPrismData.length; pi++) {
        const { faces } = allPrismData[pi];
        const def = prisms[pi];
        for (const face of faces) {
          const [sx, sy, sz] = project(face.centroid, cx, cy, fov);
          if (face.centroid[2] < -fov * 0.8) continue;
          allFaces.push({ face, prismDef: def, depth: face.centroid[2], centerProj: [sx, sy, sz] });
        }
      }

      // Sort by depth (far to near)
      allFaces.sort((a, b) => a.depth - b.depth);

      const lightDir = norm(V(0.4, 0.6, 0.8));

      // --- Render faces ---
      for (const rf of allFaces) {
        const { face, prismDef: def, centerProj } = rf;
        const fv = face.verts;
        const nDotL = Math.max(0.1, dot(face.normal, lightDir));
        const viewDot = Math.max(0.0, dot(face.normal, V(0, 0, 1)));
        const hueT = def.hueShift;
        const lightBoost = def.lightBoost;

        if (face.type === 'top') {
          const brightness = 0.35 + nDotL * 0.45 + lightBoost * 0.2;
          const rgb = greenRGB(hueT, brightness);
          const alpha = 0.55 + viewDot * 0.35;
          if (fv.length < 3) continue;
          const p = fv.map(v => project(v, cx, cy, fov));
          ctx!.beginPath();
          ctx!.moveTo(p[0][0], p[0][1]);
          for (let i = 1; i < p.length; i++) ctx!.lineTo(p[i][0], p[i][1]);
          ctx!.closePath();
          ctx!.fillStyle = rgbaStr(rgb, alpha);
          ctx!.fill();
          ctx!.strokeStyle = rgbaStr(greenRGB(hueT, 0.85), 0.8);
          ctx!.lineWidth = 1.2;
          ctx!.lineJoin = 'round';
          ctx!.stroke();
        } else if (face.type === 'side') {
          const brightnessBase = 0.15 + nDotL * 0.35 + lightBoost * 0.15;
          const alpha = 0.4 + viewDot * 0.3;
          const p = fv.map(v => project(v, cx, cy, fov));
          if (fv.length < 3) continue;

          ctx!.beginPath();
          ctx!.moveTo(p[0][0], p[0][1]);
          for (let i = 1; i < p.length; i++) ctx!.lineTo(p[i][0], p[i][1]);
          ctx!.closePath();

          const topY = Math.min(p[0][1], p[1][1]);
          const botY = Math.max(p[2][1], p[3][1]);
          const midX = (p[0][0] + p[1][0] + p[2][0] + p[3][0]) / 4;

          try {
            const grad = ctx!.createLinearGradient(midX, topY, midX, botY);
            grad.addColorStop(0, rgbaStr(greenRGB(hueT, brightnessBase + 0.3), alpha));
            grad.addColorStop(0.4, rgbaStr(greenRGB(hueT, brightnessBase + 0.1), alpha * 0.85));
            grad.addColorStop(1, rgbaStr(greenRGB(hueT, brightnessBase - 0.1), alpha * 0.6));
            ctx!.fillStyle = grad;
          } catch {
            ctx!.fillStyle = rgbaStr(greenRGB(hueT, brightnessBase), alpha);
          }
          ctx!.fill();

          ctx!.strokeStyle = rgbaStr(greenRGB(hueT, 0.6), 0.35 + viewDot * 0.2);
          ctx!.lineWidth = 0.6;
          ctx!.lineJoin = 'round';
          ctx!.stroke();
        } else {
          if (viewDot > 0.05) continue;
          const p = fv.map(v => project(v, cx, cy, fov));
          if (fv.length < 3) continue;
          ctx!.beginPath();
          ctx!.moveTo(p[0][0], p[0][1]);
          for (let i = 1; i < p.length; i++) ctx!.lineTo(p[i][0], p[i][1]);
          ctx!.closePath();
          ctx!.fillStyle = rgbaStr(greenRGB(hueT, 0.0), 0.08 + Math.abs(viewDot) * 0.15);
          ctx!.fill();
        }

        // --- Cursor glow boost ---
        const [csx, csy] = centerProj;
        const cdx = csx - w * mx;
        const cdy = csy - h * my;
        const cursorDist = Math.sqrt(cdx * cdx + cdy * cdy);
        const cursorInfluence = Math.max(0, 1 - cursorDist / (Math.max(w, h) * 0.28));

        if (cursorInfluence > 0.05) {
          const glowAlpha = cursorInfluence * 0.3;
          const glowR = def.radius * 2.5 * (1 + cursorInfluence);
          const glow = ctx!.createRadialGradient(csx, csy, glowR * 0.2, csx, csy, glowR);
          glow.addColorStop(0, rgbaStr(greenRGB(hueT, 0.95), glowAlpha));
          glow.addColorStop(1, 'transparent');
          ctx!.fillStyle = glow;
          ctx!.beginPath();
          ctx!.arc(csx, csy, glowR, 0, Math.PI * 2);
          ctx!.fill();
        }
      }

      // --- Draw prism center core dots ---
      for (let pi = 0; pi < allPrismData.length; pi++) {
        const { center } = allPrismData[pi];
        const def = prisms[pi];
        const [sx, sy, sz] = project(center, cx, cy, fov);
        const cdx = sx - w * mx;
        const cdy = sy - h * my;
        const cDist = Math.sqrt(cdx * cdx + cdy * cdy);
        const cInf = Math.max(0, 1 - cDist / (Math.max(w, h) * 0.22));
        const coreAlpha = 0.5 + cInf * 0.45;
        const coreSize = 2 + sz * 3 + cInf * 5;
        const hueT = def.hueShift;

        const coreGlow = ctx!.createRadialGradient(sx, sy, 0, sx, sy, coreSize * 3.5);
        coreGlow.addColorStop(0, rgbaStr(greenRGB(hueT, 1.0), coreAlpha * 0.7));
        coreGlow.addColorStop(0.5, rgbaStr(greenRGB(hueT, 0.7), coreAlpha * 0.2));
        coreGlow.addColorStop(1, 'transparent');
        ctx!.fillStyle = coreGlow;
        ctx!.beginPath();
        ctx!.arc(sx, sy, coreSize * 3.5, 0, Math.PI * 2);
        ctx!.fill();

        ctx!.beginPath();
        ctx!.arc(sx, sy, coreSize, 0, Math.PI * 2);
        ctx!.fillStyle = rgbaStr(greenRGB(hueT, 1.0), coreAlpha);
        ctx!.fill();
      }

      // --- Energy threads between nearby prisms ---
      for (let i = 0; i < allPrismData.length; i++) {
        for (let j = i + 1; j < allPrismData.length; j++) {
          const ca = allPrismData[i].center;
          const cb = allPrismData[j].center;
          const ddx = ca[0] - cb[0];
          const ddy = ca[1] - cb[1];
          const ddz = ca[2] - cb[2];
          const dist = Math.sqrt(ddx*ddx + ddy*ddy + ddz*ddz);
          const maxBeamDist = Math.max(w, h) * 0.4;

          if (dist < maxBeamDist) {
            const beamAlpha = (1 - dist / maxBeamDist) * 0.1;
            const [ax, ay] = project(ca, cx, cy, fov);
            const [bx, by] = project(cb, cx, cy, fov);

            ctx!.beginPath();
            ctx!.moveTo(ax, ay);
            ctx!.lineTo(bx, by);
            ctx!.strokeStyle = `rgba(74,222,128,${beamAlpha})`;
            ctx!.lineWidth = 0.4;
            ctx!.stroke();

            const pulsePhase = (t * 0.6 + i * 0.7 + j * 0.3) % 1;
            if (pulsePhase < 0.15) {
              const pulseT = pulsePhase / 0.15;
              const pulseAlpha = Math.sin(pulseT * Math.PI) * beamAlpha * 3;
              const px = ax + (bx - ax) * pulseT;
              const py = ay + (by - ay) * pulseT;
              ctx!.beginPath();
              ctx!.arc(px, py, 2.5, 0, Math.PI * 2);
              ctx!.fillStyle = `rgba(134,239,172,${pulseAlpha})`;
              ctx!.fill();
            }
          }
        }
      }

      // --- Ambient particles ---
      const particles = particlesRef.current;
      for (const p of particles) {
        p[0] += Math.sin(t * 0.4 + p[1] * 0.01) * 0.2;
        p[1] += Math.cos(t * 0.35 + p[0] * 0.01) * 0.2;
        p[2] += Math.sin(t * 0.3 + p[1] * 0.005) * 0.3;

        const pdx = p[0] - cursorWorldX;
        const pdy = p[1] - cursorWorldY;
        const pDist = Math.sqrt(pdx*pdx + pdy*pdy);
        const cursorPull = Math.max(0, 1 - pDist / (Math.max(w, h) * 0.35));
        if (cursorPull > 0.01) {
          p[0] += (cursorWorldX - p[0]) * cursorPull * 0.004;
          p[1] += (cursorWorldY - p[1]) * cursorPull * 0.004;
        }

        const spreadX = w * 0.6;
        const spreadY = h * 0.5;
        if (Math.abs(p[0]) > spreadX) p[0] *= -0.9;
        if (Math.abs(p[1]) > spreadY) p[1] *= -0.9;
        if (p[2] < 20) p[2] += 2;
        if (p[2] > 180) p[2] -= 2;

        const [sx, sy, depthScale] = project(p, cx, cy, fov);
        if (sx > -50 && sx < w + 50 && sy > -50 && sy < h + 50) {
          const particleAlpha = 0.25 + depthScale * 0.45;
          const size = 0.4 + depthScale * 1.8;

          const pGlow = ctx!.createRadialGradient(sx, sy, 0, sx, sy, size * 3);
          pGlow.addColorStop(0, `rgba(74,222,128,${particleAlpha * 0.4})`);
          pGlow.addColorStop(1, 'transparent');
          ctx!.fillStyle = pGlow;
          ctx!.beginPath();
          ctx!.arc(sx, sy, size * 3, 0, Math.PI * 2);
          ctx!.fill();

          ctx!.beginPath();
          ctx!.arc(sx, sy, size, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(134,239,172,${particleAlpha})`;
          ctx!.fill();
        }
      }

      // --- Cursor halo ---
      const cursorHalo = ctx!.createRadialGradient(w * mx, h * my, 0, w * mx, h * my, Math.max(w, h) * 0.2);
      cursorHalo.addColorStop(0, 'rgba(74,222,128,0.07)');
      cursorHalo.addColorStop(0.5, 'rgba(45,138,78,0.03)');
      cursorHalo.addColorStop(1, 'transparent');
      ctx!.fillStyle = cursorHalo;
      ctx!.beginPath();
      ctx!.arc(w * mx, h * my, Math.max(w, h) * 0.2, 0, Math.PI * 2);
      ctx!.fill();

      // --- Cursor dot ---
      ctx!.beginPath();
      ctx!.arc(w * mx, h * my, 4, 0, Math.PI * 2);
      ctx!.fillStyle = 'rgba(134,239,172,0.6)';
      ctx!.fill();
      ctx!.beginPath();
      ctx!.arc(w * mx, h * my, 1.5, 0, Math.PI * 2);
      ctx!.fillStyle = 'rgba(255,255,255,0.8)';
      ctx!.fill();

      // --- Vignette ---
      const vigGrad = ctx!.createRadialGradient(cx, cy, Math.max(w, h) * 0.4, cx, cy, Math.max(w, h) * 0.8);
      vigGrad.addColorStop(0, 'transparent');
      vigGrad.addColorStop(1, 'rgba(13,26,18,0.55)');
      ctx!.fillStyle = vigGrad;
      ctx!.fillRect(0, 0, w, h);

      animId = requestAnimationFrame(render);
    }

    function handleMouseMove(e: MouseEvent) {
      const rect = canvas!.getBoundingClientRect();
      mouseRef.current.x = (e.clientX - rect.left) / rect.width;
      mouseRef.current.y = (e.clientY - rect.top) / rect.height;
    }
    function handleMouseLeave() {
      mouseRef.current.x = 0.5;
      mouseRef.current.y = 0.5;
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
      className="absolute inset-0 w-full h-full cursor-none"
      aria-hidden="true"
    />
  );
});