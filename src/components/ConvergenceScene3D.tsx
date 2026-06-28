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
    [0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],
    [1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],
    [3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],
    [4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1],
  ];

  const edgeSet = new Set<string>();
  const edges: [number, number][] = [];
  for (const [a,b,c] of faces) {
    for (const [v1,v2] of [[a,b],[b,c],[c,a]]) {
      const key = Math.min(v1,v2) + '_' + Math.max(v1,v2);
      if (!edgeSet.has(key)) { edgeSet.add(key); edges.push([v1,v2]); }
    }
  }
  return { verts, edges, faces };
}

function makeOctahedron(r: number): Geometry {
  const verts: Vec3[] = [
    [0,r,0],[0,-r,0],[r,0,0],[-r,0,0],[0,0,r],[0,0,-r],
  ];
  const faces: [number, number, number][] = [
    [0,2,4],[0,4,3],[0,3,5],[0,5,2],
    [1,4,2],[1,3,4],[1,5,3],[1,2,5],
  ];
  const edgeSet = new Set<string>();
  const edges: [number, number][] = [];
  for (const [a,b,c] of faces) {
    for (const [v1,v2] of [[a,b],[b,c],[c,a]]) {
      const key = Math.min(v1,v2) + '_' + Math.max(v1,v2);
      if (!edgeSet.has(key)) { edgeSet.add(key); edges.push([v1,v2]); }
    }
  }
  return { verts, edges, faces };
}

function makeDodecahedron(r: number): Geometry {
  const t = (1 + Math.sqrt(5)) / 2;
  const verts: Vec3[] = [
    [-1,-1,-1],[-1,-1,1],[-1,1,-1],[-1,1,1],
    [1,-1,-1],[1,-1,1],[1,1,-1],[1,1,1],
    [0,-t,-1/t],[0,-t,1/t],[0,t,-1/t],[0,t,1/t],
    [-1/t,0,-t],[1/t,0,-t],[-1/t,0,t],[1/t,0,t],
    [-t,-1/t,0],[-t,1/t,0],[t,-1/t,0],[t,1/t,0],
  ].map(v => norm(v)).map(v => scale(v, r));

  const faces: [number, number, number][] = [
    [0,8,9,4,16],[0,16,17,2,12],[0,12,13,8],
    [1,9,8,5,14],[1,14,15,3,17],[1,17,16,9],
    [2,10,11,3,17],[2,17,16,0,12],[2,12,13,6,10],
    [3,15,14,1,17],[3,11,10,6,7],[3,7,15],
    [4,18,19,7,6],[4,6,13,8],[4,8,9,5,18],
    [5,14,1,9],[5,18,19,15,14],[5,9,8,4,18],
    [7,6,10,11],[7,19,18,4,6],[7,11,3,15,19],
    [0,12,2,10,13],[8,13,12,0],
  ];

  const edgeSet = new Set<string>();
  const edges: [number, number][] = [];
  for (const face of faces) {
    for (let i = 0; i < face.length; i++) {
      const a = face[i], b = face[(i+1) % face.length];
      const key = Math.min(a,b) + '_' + Math.max(a,b);
      if (!edgeSet.has(key)) { edgeSet.add(key); edges.push([a,b]); }
    }
  }
  return { verts, edges, faces };
}

// Star-shaped: two tetrahedra interlocked
function makeStellaOctangula(r: number): Geometry {
  const verts: Vec3[] = [
    [r,r,r],[r,-r,-r],[-r,r,-r],[-r,-r,r],
    [-r,-r,-r],[-r,r,r],[r,-r,r],[r,r,-r],
  ].map(v => norm(v)).map(v => scale(v, r));

  const faces: [number, number, number][] = [
    [0,2,1],[0,1,3],[0,3,2],
    [4,5,6],[4,6,7],[4,7,5],
    [0,5,2],[0,6,3],[0,7,1],
    [4,1,7],[4,2,5],[4,3,6],
  ];
  const edgeSet = new Set<string>();
  const edges: [number, number][] = [];
  for (const [a,b,c] of faces) {
    for (const [v1,v2] of [[a,b],[b,c],[c,a]]) {
      const key = Math.min(v1,v2) + '_' + Math.max(v1,v2);
      if (!edgeSet.has(key)) { edgeSet.add(key); edges.push([v1,v2]); }
    }
  }
  return { verts, edges, faces };
}

// ═══════════════════════════════════════════════════════════════════════════
// SCENE OBJECT
// ═══════════════════════════════════════════════════════════════════════════

interface SceneObj {
  geom: Geometry;
  pos: Vec3;          // orbit center
  rot: Vec3;          // current self-rotation angles
  rotSpeed: Vec3;     // self-rotation speed
  scale: number;
  strokeColor: string;
  fillColor: string;
  orbitRadius: number;
  orbitSpeed: number;
  orbitPhase: number;
  orbitPlane: 'xz' | 'xy' | 'yz';
  glowColor: string;
}

// ═══════════════════════════════════════════════════════════════════════════
// COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

export default memo(function ConvergenceScene3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ tx: 0, ty: 0, x: 0, y: 0 });
  const objectsRef = useRef<SceneObj[]>([]);
  const particlesRef = useRef<Vec3[]>([]);
  const initRef = useRef(false);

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
      const r = maxDim * 0.32; // base shape size

      objectsRef.current = [
        // Central icosahedron — large, prominent
        {
          geom: makeIcosahedron(r),
          pos: V(0, 0, 80),
          rot: V(0, 0, 0),
          rotSpeed: V(0.003, 0.005, 0.002),
          scale: 1.0,
          strokeColor: '#E8E1D6',
          fillColor: '#E8E1D6',
          orbitRadius: 0,
          orbitSpeed: 0,
          orbitPhase: 0,
          orbitPlane: 'xz',
          glowColor: '#E8E1D6',
        },
        // Orbiting octahedron 1
        {
          geom: makeOctahedron(r * 0.55),
          pos: V(0, 0, 80),
          rot: V(0.5, 0.3, 0.8),
          rotSpeed: V(0.006, -0.004, 0.003),
          scale: 0.55,
          strokeColor: '#B8C8D8',
          fillColor: '#B8C8D8',
          orbitRadius: maxDim * 0.28,
          orbitSpeed: 0.4,
          orbitPhase: 0,
          orbitPlane: 'xz',
          glowColor: '#B8C8D8',
        },
        // Orbiting octahedron 2
        {
          geom: makeOctahedron(r * 0.48),
          pos: V(0, 0, 80),
          rot: V(-0.3, 0.7, -0.4),
          rotSpeed: V(-0.005, 0.006, 0.004),
          scale: 0.48,
          strokeColor: '#B8C8D8',
          fillColor: '#B8C8D8',
          orbitRadius: maxDim * 0.25,
          orbitSpeed: -0.5,
          orbitPhase: Math.PI * 0.66,
          orbitPlane: 'xy',
          glowColor: '#B8C8D8',
        },
        // Stella octangula (star) orbiting higher
        {
          geom: makeStellaOctangula(r * 0.42),
          pos: V(0, 0, 80),
          rot: V(0.2, 0.2, 0.2),
          rotSpeed: V(0.004, 0.007, -0.003),
          scale: 0.42,
          strokeColor: '#E8E1D6',
          fillColor: '#E8E1D6',
          orbitRadius: maxDim * 0.3,
          orbitSpeed: 0.35,
          orbitPhase: Math.PI * 0.33,
          orbitPlane: 'yz',
          glowColor: '#E8E1D6',
        },
        // Dodecahedron — far orbit
        {
          geom: makeDodecahedron(r * 0.4),
          pos: V(0, 0, 80),
          rot: V(1.0, 0.4, 0.6),
          rotSpeed: V(-0.003, 0.005, -0.004),
          scale: 0.4,
          strokeColor: '#B8C8D8',
          fillColor: '#B8C8D8',
          orbitRadius: maxDim * 0.32,
          orbitSpeed: -0.3,
          orbitPhase: Math.PI * 1.5,
          orbitPlane: 'xz',
          glowColor: '#B8C8D8',
        },
        // Small icosahedron — close orbit
        {
          geom: makeIcosahedron(r * 0.35),
          pos: V(0, 0, 80),
          rot: V(-0.6, -0.3, 0.5),
          rotSpeed: V(0.007, -0.006, 0.005),
          scale: 0.35,
          strokeColor: '#E8E1D6',
          fillColor: '#E8E1D6',
          orbitRadius: maxDim * 0.22,
          orbitSpeed: -0.55,
          orbitPhase: Math.PI * 1.2,
          orbitPlane: 'xy',
          glowColor: '#E8E1D6',
        },
      ];

      // Ambient particles
      const particles: Vec3[] = [];
      const spread = maxDim * 0.7;
      for (let i = 0; i < 60; i++) {
        particles.push(V(
          (Math.random() - 0.5) * spread * 2,
          (Math.random() - 0.5) * spread * 2,
          20 + Math.random() * 160,
        ));
      }
      particlesRef.current = particles;
      initRef.current = true;
    }

    function getOrbitPos(obj: SceneObj, time: number): Vec3 {
      const angle = time * obj.orbitSpeed + obj.orbitPhase;
      const r = obj.orbitRadius;
      const base = obj.pos;
      switch (obj.orbitPlane) {
        case 'xz': return add(base, V(Math.cos(angle) * r, 0, Math.sin(angle) * r));
        case 'xy': return add(base, V(Math.cos(angle) * r, Math.sin(angle) * r, 0));
        case 'yz': return add(base, V(0, Math.cos(angle) * r, Math.sin(angle) * r));
      }
    }

    function getTransformedVerts(obj: SceneObj): Vec3[] {
      return obj.geom.verts.map(v => {
        let tv = scale(v, obj.scale);
        tv = rotX(tv, obj.rot[0]);
        tv = rotY(tv, obj.rot[1]);
        tv = rotZ(tv, obj.rot[2]);
        return tv;
      });
    }

    function render(time: number) {
      t = time * 0.001;

      // Smooth mouse follow
      const mx = mouseRef.current.tx + (mouseRef.current.x - mouseRef.current.tx) * 0.05;
      const my = mouseRef.current.ty + (mouseRef.current.y - mouseRef.current.ty) * 0.05;
      mouseRef.current.tx = mx;
      mouseRef.current.ty = my;

      // Camera parallax based on mouse
      const camShiftX = (mx - 0.5) * w * 0.12;
      const camShiftY = (my - 0.5) * h * 0.12;
      const cx = w / 2 + camShiftX;
      const cy = h / 2 + camShiftY;
      const fov = Math.max(w, h) * 0.9;

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, w, h);

      // --- Ambient background glow ---
      const bgGrad = ctx!.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.5);
      bgGrad.addColorStop(0, 'rgba(184,200,216,0.04)');
      bgGrad.addColorStop(0.5, 'rgba(232,225,214,0.02)');
      bgGrad.addColorStop(1, 'transparent');
      ctx!.fillStyle = bgGrad;
      ctx!.fillRect(0, 0, w, h);

      // --- Update objects ---
      const objects = objectsRef.current;
      for (const obj of objects) {
        obj.rot[0] += obj.rotSpeed[0];
        obj.rot[1] += obj.rotSpeed[1];
        obj.rot[2] += obj.rotSpeed[2];
      }

      // Compute world-space positions and transformed vertices for all objects
      interface DrawItem {
        obj: SceneObj;
        worldPos: Vec3;
        transformedVerts: Vec3[];
        projectedVerts: [number, number, number][]; // [sx, sy, depthScale]
      }

      const drawItems: DrawItem[] = objects.map(obj => {
        const worldPos = getOrbitPos(obj, t);
        const transformedVerts = getTransformedVerts(obj).map(v => add(v, worldPos));
        const projectedVerts = transformedVerts.map(v => project(v, cx, cy, fov));
        return { obj, worldPos, transformedVerts, projectedVerts };
      });

      // Sort by depth (farthest first)
      drawItems.sort((a, b) => {
        const depthA = a.projectedVerts.reduce((s, v) => s + v[2], 0) / a.projectedVerts.length;
        const depthB = b.projectedVerts.reduce((s, v) => s + v[2], 0) / b.projectedVerts.length;
        return depthA - depthB;
      });

      // --- Draw shapes ---
      for (const item of drawItems) {
        const { obj, transformedVerts, projectedVerts } = item;
        const pv = projectedVerts;
        const faces = obj.geom.faces;
        const edges = obj.geom.edges;

        // Average depth for glow sizing
        const avgDepth = pv.reduce((s, v) => s + v[2], 0) / pv.length;

        // Glow halo behind shape
        const glowR = obj.scale * 80 * avgDepth;
        const glowAlpha = 0.14 * avgDepth;
        const gHex = obj.glowColor;
        const gR = parseInt(gHex.slice(1,3), 16);
        const gG = parseInt(gHex.slice(3,5), 16);
        const gB = parseInt(gHex.slice(5,7), 16);
        const glowCx = pv.reduce((s,v) => s+v[0], 0) / pv.length;
        const glowCy = pv.reduce((s,v) => s+v[1], 0) / pv.length;
        const glow = ctx!.createRadialGradient(glowCx, glowCy, glowR * 0.3, glowCx, glowCy, glowR);
        glow.addColorStop(0, `rgba(${gR},${gG},${gB},${glowAlpha})`);
        glow.addColorStop(1, 'transparent');
        ctx!.fillStyle = glow;
        ctx!.fillRect(0, 0, w, h);

        // Draw faces (with back-face culling and lighting)
        for (const face of faces) {
          const [i1, i2, i3] = face;
          const v1 = transformedVerts[i1];
          const v2 = transformedVerts[i2];
          const v3 = transformedVerts[i3];

          // Face normal (cross product of two edges)
          const e1 = sub(v2, v1);
          const e2 = sub(v3, v1);
          const normal = norm([
            e1[1]*e2[2] - e1[2]*e2[1],
            e1[2]*e2[0] - e1[0]*e2[2],
            e1[0]*e2[1] - e1[1]*e2[0],
          ]);

          // View direction from face center to camera
          const faceCenter = scale(add(add(v1, v2), v3), 1/3);
          const toCamera = norm(sub([0, 0, 300], faceCenter));

          const facing = dot(normal, toCamera);

          if (facing > 0) {
            // Front face — draw with lighting
            const lightDir = norm([0.3, 0.5, 0.8]);
            const diffuse = Math.max(0.15, dot(normal, lightDir));
            const faceAlpha = 0.13 + diffuse * 0.16;

            ctx!.beginPath();
            ctx!.moveTo(pv[i1][0], pv[i1][1]);
            ctx!.lineTo(pv[i2][0], pv[i2][1]);
            ctx!.lineTo(pv[i3][0], pv[i3][1]);
            ctx!.closePath();

            // Parse the fill color and apply alpha
            const hex = obj.fillColor;
            const r = parseInt(hex.slice(1,3), 16);
            const g = parseInt(hex.slice(3,5), 16);
            const b = parseInt(hex.slice(5,7), 16);
            ctx!.fillStyle = `rgba(${r},${g},${b},${faceAlpha})`;
            ctx!.fill();
          }
        }

        // Draw edges (wireframe)
        for (const [i1, i2] of edges) {
          const v1 = transformedVerts[i1];
          const v2 = transformedVerts[i2];
          const mid = scale(add(v1, v2), 0.5);
          const toCamera = norm(sub([0, 0, 300], mid));
          const depthFactor = Math.max(0.3, dot(toCamera, [0, 0, 1]));

          const edgeAlpha = 0.35 + depthFactor * 0.5;
          const edgeWidth = 0.8 + depthFactor * 1.2;

          ctx!.beginPath();
          ctx!.moveTo(pv[i1][0], pv[i1][1]);
          ctx!.lineTo(pv[i2][0], pv[i2][1]);

          const eHex = obj.strokeColor;
          const er = parseInt(eHex.slice(1,3), 16);
          const eg = parseInt(eHex.slice(3,5), 16);
          const eb = parseInt(eHex.slice(5,7), 16);
          ctx!.strokeStyle = `rgba(${er},${eg},${eb},${edgeAlpha})`;
          ctx!.lineWidth = edgeWidth;
          ctx!.lineCap = 'round';
          ctx!.stroke();
        }

        // Draw vertices as small glowing dots
        for (let i = 0; i < pv.length; i++) {
          const vertAlpha = 0.55 + Math.sin(t * 3 + i) * 0.15;
          ctx!.beginPath();
          ctx!.arc(pv[i][0], pv[i][1], 1.8 * pv[i][2], 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(255,255,255,${vertAlpha * 0.75})`;
          ctx!.fill();
        }
      }

      // --- Ambient particles ---
      const particles = particlesRef.current;
      for (const p of particles) {
        p[0] += Math.sin(t * 0.3 + p[1] * 0.01) * 0.15;
        p[1] += Math.cos(t * 0.25 + p[0] * 0.01) * 0.15;
        const spread = Math.max(w, h) * 0.7;
        if (Math.abs(p[0]) > spread) p[0] *= -0.95;
        if (Math.abs(p[1]) > spread) p[1] *= -0.95;
        const [sx, sy, depthScale] = project(p, cx, cy, fov);
        if (sx > -50 && sx < w + 50 && sy > -50 && sy < h + 50) {
          const particleAlpha = 0.18 + depthScale * 0.28;
          const size = 0.5 + depthScale * 2;
          ctx!.beginPath();
          ctx!.arc(sx, sy, size, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(232,225,214,${particleAlpha})`;
          ctx!.fill();
        }
      }

      // --- Connection threads between nearby shapes ---
      for (let i = 0; i < drawItems.length; i++) {
        for (let j = i + 1; j < drawItems.length; j++) {
          const a = drawItems[i].worldPos;
          const b = drawItems[j].worldPos;
          const dx = a[0] - b[0];
          const dy = a[1] - b[1];
          const dz = a[2] - b[2];
          const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);
          const maxDist = Math.max(w, h) * 0.5;

          if (dist < maxDist) {
            const threadAlpha = (1 - dist / maxDist) * 0.08;
            const [ax, ay] = project(a, cx, cy, fov);
            const [bx, by] = project(b, cx, cy, fov);

            ctx!.beginPath();
            ctx!.moveTo(ax, ay);
            ctx!.lineTo(bx, by);
            ctx!.strokeStyle = `rgba(232,225,214,${threadAlpha})`;
            ctx!.lineWidth = 0.5;
            ctx!.setLineDash([2, 6]);
            ctx!.stroke();
            ctx!.setLineDash([]);
          }
        }
      }

      // --- Subtle vignette ---
      const vigGrad = ctx!.createRadialGradient(cx, cy, Math.max(w,h)*0.35, cx, cy, Math.max(w,h)*0.75);
      vigGrad.addColorStop(0, 'transparent');
      vigGrad.addColorStop(1, 'rgba(22,42,34,0.5)');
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
      className="absolute inset-0 w-full h-full cursor-crosshair"
      aria-hidden="true"
    />
  );
});