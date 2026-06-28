import { useState, useRef, useEffect, useCallback } from 'react';
import PageMeta from '../components/PageMeta';
import SectionWrapper from '../components/SectionWrapper';
import ScrollReveal from '../components/ScrollReveal';
import PortfolioPrismScene3D from '../components/PortfolioPrismScene3D';
import { portfolioCompanies } from '../data/siteContent';

// ── Inline SVG Icons ──
function ExternalLinkIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

const countryFlags: Record<string, string> = {
  Netherlands: '🇳🇱',
  Finland: '🇫🇮',
  Switzerland: '🇨🇭',
  'Saudi Arabia': '🇸🇦',
  Luxembourg: '🇱🇺',
  USA: '🇺🇸',
};

/* ═══════════════════════════════════════════════
   3D MATH HELPERS
   ═══════════════════════════════════════════════ */

interface Point3D { x: number; y: number; z: number; }

function rotateX(p: Point3D, angle: number): Point3D {
  const c = Math.cos(angle), s = Math.sin(angle);
  return { x: p.x, y: p.y * c - p.z * s, z: p.y * s + p.z * c };
}
function rotateY(p: Point3D, angle: number): Point3D {
  const c = Math.cos(angle), s = Math.sin(angle);
  return { x: p.x * c + p.z * s, y: p.y, z: -p.x * s + p.z * c };
}
function rotateZ(p: Point3D, angle: number): Point3D {
  const c = Math.cos(angle), s = Math.sin(angle);
  return { x: p.x * c - p.y * s, y: p.x * s + p.y * c, z: p.z };
}
function project(p: Point3D, fl: number): { x: number; y: number; scale: number } {
  const s = fl / (fl + p.z);
  return { x: p.x * s, y: p.y * s, scale: s };
}

const PHI = (1 + Math.sqrt(5)) / 2;
const ICO_VERTICES: Point3D[] = [
  { x: -1, y: PHI, z: 0 }, { x: 1, y: PHI, z: 0 }, { x: -1, y: -PHI, z: 0 }, { x: 1, y: -PHI, z: 0 },
  { x: 0, y: -1, z: PHI }, { x: 0, y: 1, z: PHI }, { x: 0, y: -1, z: -PHI }, { x: 0, y: 1, z: -PHI },
  { x: PHI, y: 0, z: -1 }, { x: PHI, y: 0, z: 1 }, { x: -PHI, y: 0, z: -1 }, { x: -PHI, y: 0, z: 1 },
];
const ICO_EDGES: [number, number][] = [
  [0,1],[0,5],[0,7],[0,10],[0,11],[1,5],[1,7],[1,8],[1,9],
  [2,3],[2,4],[2,6],[2,10],[2,11],[3,4],[3,6],[3,8],[3,9],
  [4,5],[4,9],[4,11],[5,9],[5,11],[6,7],[6,8],[6,10],[7,8],[7,10],[8,9],[10,11],
];

const OCT_VERTICES: Point3D[] = [
  { x: 1, y: 0, z: 0 }, { x: -1, y: 0, z: 0 },
  { x: 0, y: 1, z: 0 }, { x: 0, y: -1, z: 0 },
  { x: 0, y: 0, z: 1 }, { x: 0, y: 0, z: -1 },
];
const OCT_EDGES: [number, number][] = [
  [0,2],[0,3],[0,4],[0,5],[1,2],[1,3],[1,4],[1,5],[2,4],[2,5],[3,4],[3,5],
];

/* ═══════════════════════════════════════════════
   PORTFOLIO CARD ANIMATION — 3D wireframe + orbit rings
   ═══════════════════════════════════════════════ */
function PortfolioCardAnimation({ industry }: { industry: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, animId: number;

    const resize = () => {
      w = canvas.offsetWidth;
      h = canvas.offsetHeight;
      canvas.width = w * 2;
      canvas.height = h * 2;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const isFinance = industry.includes('Asset') || industry.includes('Finance') || industry.includes('Legal');
    const isTech = industry.includes('AI') || industry.includes('Blockchain') || industry.includes('Dev');
    const isRealEstate = industry.includes('Real Estate');
    const baseHue = isFinance ? 158 : isTech ? 200 : isRealEstate ? 40 : 158;
    const baseSat = 25;

    const particles: { x: number; y: number; z: number; angle: number; speed: number; orbitR: number; tiltX: number; tiltY: number; size: number; alpha: number; phase: number }[] = [];
    for (let i = 0; i < 25; i++) {
      particles.push({
        x: 0, y: 0, z: (Math.random() - 0.5) * 0.6,
        angle: Math.random() * Math.PI * 2,
        speed: 0.004 + Math.random() * 0.008,
        orbitR: 0.15 + Math.random() * 0.35,
        tiltX: (Math.random() - 0.5) * 0.6,
        tiltY: (Math.random() - 0.5) * 0.6,
        size: 0.6 + Math.random() * 1.4,
        alpha: 0.12 + Math.random() * 0.2,
        phase: Math.random() * Math.PI * 2,
      });
    }

    let t = 0;
    const draw = () => {
      t += 0.014;
      const w2 = canvas.width / 2;
      const h2 = canvas.height / 2;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const cx = w2 * 0.5, cy = h2 * 0.5;
      const scale = Math.min(w2, h2) * 0.38;
      const fl = 3.5;

      const ambGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(w2, h2) * 0.6);
      ambGrad.addColorStop(0, `hsla(${baseHue}, ${baseSat}%, 50%, 0.04)`);
      ambGrad.addColorStop(0.5, `hsla(${baseHue}, ${baseSat}%, 40%, 0.02)`);
      ambGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = ambGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      ctx.translate(cx, cy);
      const rotX = t * 0.25 + 0.3;
      const rotY = t * 0.35;
      const rotZ = t * 0.15;
      const projected = OCT_VERTICES.map(v => {
        let p = { ...v };
        p = rotateX(p, rotX);
        p = rotateY(p, rotY);
        p = rotateZ(p, rotZ);
        return project(p, fl);
      });

      for (const [a, b] of OCT_EDGES) {
        const pa = projected[a], pb = projected[b];
        const midZ = (OCT_VERTICES[a].z + OCT_VERTICES[b].z) / 2;
        const alpha = 0.10 + (midZ + 1) * 0.08;
        const lw = 0.6 + (pa.scale + pb.scale) * 0.3;
        ctx.beginPath();
        ctx.moveTo(pa.x * scale, pa.y * scale);
        ctx.lineTo(pb.x * scale, pb.y * scale);
        ctx.strokeStyle = `hsla(${baseHue}, ${baseSat}%, 65%, ${alpha})`;
        ctx.lineWidth = lw;
        ctx.stroke();
        if (a < 6) {
          ctx.beginPath();
          ctx.arc(pa.x * scale, pa.y * scale, 1.2 * pa.scale, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${baseHue}, ${baseSat}%, 75%, ${0.25 + pa.scale * 0.2})`;
          ctx.fill();
        }
      }
      ctx.restore();

      const ringTilts = [
        { rx: 0.5, ry: 0.0 },
        { rx: -0.3, ry: 0.5 },
        { rx: 0.2, ry: -0.45 },
      ];
      for (let ri = 0; ri < ringTilts.length; ri++) {
        const { rx, ry } = ringTilts[ri];
        const ringR = scale * (0.55 + ri * 0.1);
        ctx.beginPath();
        for (let a = 0; a <= Math.PI * 2; a += 0.03) {
          const px = Math.cos(a) * ringR;
          const py = Math.sin(a) * ringR;
          const tx = px * Math.cos(ry) + py * Math.sin(rx) * Math.sin(ry);
          const ty = py * Math.cos(rx);
          if (a === 0) ctx.moveTo(cx + tx, cy + ty);
          else ctx.lineTo(cx + tx, cy + ty);
        }
        ctx.strokeStyle = `hsla(${baseHue}, ${baseSat}%, 60%, ${0.06 + ri * 0.02})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      for (const p of particles) {
        p.angle += p.speed;
        const orbitX = Math.cos(p.angle) * p.orbitR;
        const orbitY = Math.sin(p.angle) * p.orbitR;
        const tx = orbitX * Math.cos(p.tiltY) + orbitY * Math.sin(p.tiltX) * Math.sin(p.tiltY);
        const ty = orbitY * Math.cos(p.tiltX);
        const tz = p.z + Math.sin(t * 0.5 + p.phase) * 0.15;

        const proj = project({ x: tx, y: ty, z: tz }, fl);
        const px = cx + proj.x * scale * 1.4;
        const py = cy + proj.y * scale * 1.4;
        const sz = p.size * proj.scale;

        const pulse = Math.sin(t * 0.7 + p.phase) * 0.3 + 0.7;
        const alpha = p.alpha * pulse * proj.scale;

        const g = ctx.createRadialGradient(px, py, 0, px, py, sz * 4);
        g.addColorStop(0, `hsla(${baseHue}, ${baseSat}%, 55%, ${alpha * 0.25})`);
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, sz * 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowColor = `hsla(${baseHue}, ${baseSat}%, 55%, ${alpha * 0.25})`;
        ctx.shadowBlur = 4 * proj.scale;
        ctx.beginPath();
        ctx.arc(px, py, sz * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(40, 15%, 85%, ${alpha})`;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const pi = particles[i], pj = particles[j];
          const projI = project({ x: Math.cos(pi.angle) * pi.orbitR, y: Math.sin(pi.angle) * pi.orbitR, z: pi.z }, fl);
          const projJ = project({ x: Math.cos(pj.angle) * pj.orbitR, y: Math.sin(pj.angle) * pj.orbitR, z: pj.z }, fl);
          const ix = cx + projI.x * scale * 1.4, iy = cy + projI.y * scale * 1.4;
          const jx = cx + projJ.x * scale * 1.4, jy = cy + projJ.y * scale * 1.4;
          const dx = ix - jx, dy = iy - jy;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < scale * 0.6) {
            const a = (1 - dist / (scale * 0.6)) * 0.05;
            ctx.beginPath();
            ctx.moveTo(ix, iy);
            ctx.lineTo(jx, jy);
            ctx.strokeStyle = `hsla(${baseHue}, ${baseSat}%, 70%, ${a})`;
            ctx.lineWidth = 0.4;
            ctx.stroke();
          }
        }
      }

      animId = requestAnimationFrame(draw);
    };
    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, [industry]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
}

/* ═══════════════════════════════════════════════
   FEATURED DETAIL ANIMATION — torus knot + 3D shapes
   ═══════════════════════════════════════════════ */
function FeaturedDetailAnimation() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, animId: number;

    const resize = () => {
      w = canvas.offsetWidth;
      h = canvas.offsetHeight;
      canvas.width = w * 2;
      canvas.height = h * 2;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const torusKnotPoints: Point3D[] = [];
    const TK_STEPS = 300;
    for (let i = 0; i < TK_STEPS; i++) {
      const a = (i / TK_STEPS) * Math.PI * 2;
      const r = 0.75 + Math.cos(3 * a) * 0.2;
      const x = Math.cos(2 * a) * r;
      const y = Math.sin(2 * a) * r;
      const z = Math.sin(3 * a) * 0.25;
      torusKnotPoints.push({ x, y, z });
    }

    const particles: {
      x: number; y: number; z: number;
      vx: number; vy: number; vz: number;
      size: number; alpha: number; phase: number;
      hue: number; sat: number; light: number;
      orbitAngle: number; orbitSpeed: number; orbitRadius: number;
      orbitCX: number; orbitCY: number; orbitTiltX: number; orbitTiltY: number;
    }[] = [];

    for (let i = 0; i < 80; i++) {
      const isGreen = Math.random() > 0.45;
      particles.push({
        x: (Math.random() - 0.5) * 1.6,
        y: (Math.random() - 0.5) * 1.6,
        z: (Math.random() - 0.5) * 0.8,
        vx: 0, vy: 0, vz: 0,
        size: 1 + Math.random() * 3,
        alpha: 0.05 + Math.random() * 0.14,
        phase: Math.random() * Math.PI * 2,
        hue: isGreen ? (155 + Math.random() * 12) : (195 + Math.random() * 15),
        sat: isGreen ? (22 + Math.random() * 10) : (18 + Math.random() * 10),
        light: isGreen ? (35 + Math.random() * 15) : (60 + Math.random() * 15),
        orbitAngle: Math.random() * Math.PI * 2,
        orbitSpeed: 0.002 + Math.random() * 0.006,
        orbitRadius: 0.05 + Math.random() * 0.5,
        orbitCX: (Math.random() - 0.5) * 0.3,
        orbitCY: (Math.random() - 0.5) * 0.3,
        orbitTiltX: (Math.random() - 0.5) * 0.5,
        orbitTiltY: (Math.random() - 0.5) * 0.5,
      });
    }

    const blobs: { x: number; y: number; radius: number; hue: number; alpha: number; phase: number; speedX: number; speedY: number }[] = [];
    for (let i = 0; i < 5; i++) {
      blobs.push({
        x: 0.5, y: 0.5,
        radius: 0.18 + Math.random() * 0.28,
        hue: [158, 200, 40, 170, 210][i],
        alpha: 0.03 + Math.random() * 0.04,
        phase: Math.random() * Math.PI * 2,
        speedX: 0.015 + Math.random() * 0.03,
        speedY: 0.012 + Math.random() * 0.025,
      });
    }

    const dustMotes: { x: number; y: number; size: number; alpha: number; phase: number; speed: number; driftX: number; driftY: number }[] = [];
    for (let i = 0; i < 15; i++) {
      dustMotes.push({
        x: Math.random(), y: Math.random(),
        size: 0.8 + Math.random() * 1.8,
        alpha: 0.08 + Math.random() * 0.18,
        phase: Math.random() * Math.PI * 2,
        speed: 0.0003 + Math.random() * 0.0008,
        driftX: (Math.random() - 0.5) * 0.4,
        driftY: (Math.random() - 0.5) * 0.4,
      });
    }

    let t = 0;
    const draw = () => {
      t += 0.01;
      const w2 = canvas.width / 2;
      const h2 = canvas.height / 2;
      const scale = Math.min(w2, h2) * 0.7;
      const fl = 3.0;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const blob of blobs) {
        blob.x = 0.5 + Math.sin(t * blob.speedX + blob.phase) * 0.35;
        blob.y = 0.5 + Math.cos(t * blob.speedY + blob.phase * 1.3) * 0.3;
        const bx = w2 * blob.x;
        const by = h2 * blob.y;
        const br = blob.radius * Math.min(w2, h2);

        const grad = ctx.createRadialGradient(bx, by, 0, bx, by, br);
        grad.addColorStop(0, `hsla(${blob.hue}, 28%, 48%, ${blob.alpha})`);
        grad.addColorStop(0.5, `hsla(${blob.hue}, 22%, 38%, ${blob.alpha * 0.5})`);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      const tkCX = w2 * 0.5, tkCY = h2 * 0.5;
      const tkScale = scale * 0.5;
      const tkRotY = t * 0.4;
      const tkRotX = t * 0.2 + 0.4;
      const tkRotZ = t * 0.15;

      ctx.beginPath();
      for (let i = 0; i < torusKnotPoints.length; i++) {
        let p = { ...torusKnotPoints[i] };
        p = rotateY(p, tkRotY);
        p = rotateX(p, tkRotX);
        p = rotateZ(p, tkRotZ);
        const proj = project(p, fl);
        const sx = tkCX + proj.x * tkScale;
        const sy = tkCY + proj.y * tkScale;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      const tkGrad = ctx.createLinearGradient(tkCX - tkScale, tkCY, tkCX + tkScale, tkCY);
      tkGrad.addColorStop(0, 'hsla(158, 28%, 50%, 0.15)');
      tkGrad.addColorStop(0.5, 'hsla(200, 25%, 65%, 0.22)');
      tkGrad.addColorStop(1, 'hsla(158, 28%, 50%, 0.15)');
      ctx.strokeStyle = tkGrad;
      ctx.lineWidth = 1.2;
      ctx.shadowColor = 'hsla(158, 30%, 50%, 0.12)';
      ctx.shadowBlur = 14;
      ctx.stroke();
      ctx.shadowBlur = 0;

      const icoOrbitAngle = t * 0.5;
      const icoOrbitR = scale * 0.28;
      const icoCX = tkCX + Math.cos(icoOrbitAngle) * icoOrbitR;
      const icoCY = tkCY + Math.sin(icoOrbitAngle * 0.7) * icoOrbitR * 0.5;
      const icoScale = scale * 0.13;

      const icoProj = ICO_VERTICES.map(v => {
        let p = { ...v };
        p = rotateY(p, t * 0.6);
        p = rotateX(p, t * 0.35 + 0.5);
        p = rotateZ(p, t * 0.25);
        return project(p, fl);
      });

      for (const [a, b] of ICO_EDGES) {
        const pa = icoProj[a], pb = icoProj[b];
        ctx.beginPath();
        ctx.moveTo(icoCX + pa.x * icoScale, icoCY + pa.y * icoScale);
        ctx.lineTo(icoCX + pb.x * icoScale, icoCY + pb.y * icoScale);
        ctx.strokeStyle = `hsla(200, 22%, 70%, ${0.08 + (pa.scale + pb.scale) * 0.04})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      const octOrbitAngle = t * 0.6 + Math.PI;
      const octOrbitR = scale * 0.22;
      const octCX = tkCX + Math.cos(octOrbitAngle * 0.8) * octOrbitR;
      const octCY = tkCY + Math.sin(octOrbitAngle) * octOrbitR * 0.7;
      const octScale = scale * 0.10;

      const octProj = OCT_VERTICES.map(v => {
        let p = { ...v };
        p = rotateY(p, t * 0.5);
        p = rotateX(p, -t * 0.4);
        p = rotateZ(p, t * 0.3);
        return project(p, fl);
      });

      for (const [a, b] of OCT_EDGES) {
        const pa = octProj[a], pb = octProj[b];
        ctx.beginPath();
        ctx.moveTo(octCX + pa.x * octScale, octCY + pa.y * octScale);
        ctx.lineTo(octCX + pb.x * octScale, octCY + pb.y * octScale);
        ctx.strokeStyle = `hsla(158, 25%, 60%, ${0.06 + (pa.scale + pb.scale) * 0.04})`;
        ctx.lineWidth = 0.4;
        ctx.stroke();
      }

      const ringDefs = [
        { rx: 0.0, ry: 0.0, r: 0.55, hue: 158, alpha: 0.05 },
        { rx: 0.6, ry: 0.0, r: 0.50, hue: 200, alpha: 0.05 },
        { rx: -0.4, ry: 0.5, r: 0.45, hue: 170, alpha: 0.04 },
        { rx: 0.3, ry: -0.55, r: 0.42, hue: 190, alpha: 0.04 },
      ];
      for (const ring of ringDefs) {
        const rr = ring.r * scale;
        ctx.beginPath();
        for (let a = 0; a <= Math.PI * 2; a += 0.02) {
          const px = Math.cos(a) * rr;
          const py = Math.sin(a) * rr;
          const tx = px * Math.cos(ring.ry) + py * Math.sin(ring.rx) * Math.sin(ring.ry);
          const ty = py * Math.cos(ring.rx);
          if (a === 0) ctx.moveTo(tkCX + tx, tkCY + ty);
          else ctx.lineTo(tkCX + tx, tkCY + ty);
        }
        ctx.strokeStyle = `hsla(${ring.hue}, 22%, 60%, ${ring.alpha})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      for (let ri = 0; ri < 3; ri++) {
        const rPhase = t * (0.04 + ri * 0.015) + ri * 2.0;
        const rAmp = scale * (0.18 + ri * 0.06);
        const cx1 = tkCX + Math.cos(rPhase) * rAmp;
        const cy1 = tkCY + Math.sin(rPhase * 0.7) * rAmp * 0.6;
        const cx2 = tkCX + Math.cos(rPhase + Math.PI) * rAmp * 0.8;
        const cy2 = tkCY + Math.sin(rPhase * 0.7 + Math.PI) * rAmp * 0.7;

        ctx.beginPath();
        ctx.moveTo(cx1, cy1);
        const cpx1 = cx1 + Math.cos(rPhase + 1.5) * rAmp * 0.6;
        const cpy1 = cy1 + Math.sin(rPhase + 1.5) * rAmp * 0.5;
        const cpx2 = cx2 + Math.cos(rPhase - 1.5) * rAmp * 0.6;
        const cpy2 = cy2 + Math.sin(rPhase - 1.5) * rAmp * 0.5;
        ctx.bezierCurveTo(cpx1, cpy1, cpx2, cpy2, cx2, cy2);
        ctx.strokeStyle = `hsla(${155 + ri * 15}, 22%, 65%, ${0.05 + ri * 0.015})`;
        ctx.lineWidth = 0.6 + ri * 0.2;
        ctx.stroke();
      }

      for (const p of particles) {
        p.orbitAngle += p.orbitSpeed;
        const orbX = Math.cos(p.orbitAngle) * p.orbitRadius;
        const orbY = Math.sin(p.orbitAngle) * p.orbitRadius;
        const tgtX = p.orbitCX + orbX * Math.cos(p.orbitTiltY) + orbY * Math.sin(p.orbitTiltX) * Math.sin(p.orbitTiltY);
        const tgtY = p.orbitCY + orbY * Math.cos(p.orbitTiltX);
        const tgtZ = p.z + Math.sin(t * 0.4 + p.phase) * 0.15;

        const driftX = Math.sin(t * 0.25 + p.phase) * 0.08;
        const driftY = Math.cos(t * 0.2 + p.phase * 1.3) * 0.08;

        p.vx += ((tgtX + driftX) - p.x) * 0.015;
        p.vy += ((tgtY + driftY) - p.y) * 0.015;
        p.vz += (tgtZ - p.z) * 0.015;
        p.vx *= 0.93;
        p.vy *= 0.93;
        p.vz *= 0.93;
        p.x += p.vx;
        p.y += p.vy;
        p.z += p.vz;

        const proj = project(p, fl);
        const px = w2 * (0.5 + proj.x * 0.9);
        const py = h2 * (0.5 + proj.y * 0.9);
        const sz = p.size * proj.scale;

        const pulse = Math.sin(t * 0.5 + p.phase) * 0.3 + 0.7;
        const alpha = p.alpha * pulse * proj.scale;

        const g = ctx.createRadialGradient(px, py, 0, px, py, sz * 5);
        g.addColorStop(0, `hsla(${p.hue}, ${p.sat}%, ${p.light}%, ${alpha * 0.25})`);
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, sz * 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowColor = `hsla(${p.hue}, ${p.sat}%, ${p.light}%, ${alpha * 0.3})`;
        ctx.shadowBlur = 6 * proj.scale;
        ctx.beginPath();
        ctx.arc(px, py, sz * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, ${p.sat + 3}%, ${p.light + 10}%, ${alpha})`;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const pi = particles[i], pj = particles[j];
          const projI = project(pi, fl), projJ = project(pj, fl);
          const ix = w2 * (0.5 + projI.x * 0.9), iy = h2 * (0.5 + projI.y * 0.9);
          const jx = w2 * (0.5 + projJ.x * 0.9), jy = h2 * (0.5 + projJ.y * 0.9);
          const dx = ix - jx, dy = iy - jy;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < scale * 0.22) {
            const a = (1 - dist / (scale * 0.22)) * 0.035;
            ctx.beginPath();
            ctx.moveTo(ix, iy);
            ctx.lineTo(jx, jy);
            ctx.strokeStyle = `hsla(200, 18%, 68%, ${a})`;
            ctx.lineWidth = 0.4;
            ctx.stroke();
          }
        }
      }

      for (const mote of dustMotes) {
        mote.x += mote.speed * Math.sin(t * 0.3 + mote.phase);
        mote.y += mote.speed * Math.cos(t * 0.25 + mote.phase * 1.3);
        mote.x += mote.driftX * 0.002;
        mote.y += mote.driftY * 0.002;
        if (mote.x < 0) mote.x += 1;
        if (mote.x > 1) mote.x -= 1;
        if (mote.y < 0) mote.y += 1;
        if (mote.y > 1) mote.y -= 1;

        const mx = w2 * mote.x;
        const my = h2 * mote.y;
        const pulse = Math.sin(t * 0.6 + mote.phase) * 0.3 + 0.7;
        const alpha = mote.alpha * pulse;

        ctx.shadowColor = `hsla(40, 20%, 75%, ${alpha * 0.4})`;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(mx, my, mote.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(40, 18%, 80%, ${alpha})`;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      const corePulse = Math.sin(t * 0.7) * 0.2 + 0.8;
      const coreGrad = ctx.createRadialGradient(tkCX, tkCY, 0, tkCX, tkCY, scale * 0.12 * corePulse);
      coreGrad.addColorStop(0, 'hsla(158, 30%, 55%, 0.10)');
      coreGrad.addColorStop(0.4, 'hsla(158, 25%, 45%, 0.05)');
      coreGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(tkCX, tkCY, scale * 0.12 * corePulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowColor = 'hsla(158, 30%, 60%, 0.25)';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(tkCX, tkCY, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = 'hsla(40, 15%, 85%, 0.7)';
      ctx.fill();
      ctx.shadowBlur = 0;

      animId = requestAnimationFrame(draw);
    };
    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
}

/* ═══════════════════════════════════════════════
   3D MOUSE-TILT HOOK
   ═══════════════════════════════════════════════ */
function useTilt3D(disabled: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!ref.current || disabled) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 12, ry: x * 12 });
  }, [disabled]);

  const handleMouseLeave = useCallback(() => {
    setTilt({ rx: 0, ry: 0 });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || disabled) return;
    el.addEventListener('mousemove', handleMouseMove);
    el.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      el.removeEventListener('mousemove', handleMouseMove);
      el.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [disabled, handleMouseMove, handleMouseLeave]);

  return { tiltRef: ref, tilt };
}

/* ═══════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════ */
export default function Portfolio() {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const selectedCompany = selectedIdx !== null ? portfolioCompanies[selectedIdx] : null;

  return (
    <>
      <PageMeta path="/portfolio" />

      {/* ═══════════════ HERO ═══════════════ */}
      <section className="relative bg-brand-green pt-28 lg:pt-36 pb-20 lg:pb-28 overflow-hidden min-h-[70vh] lg:min-h-[75vh] flex items-center">
        <PortfolioPrismScene3D />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center w-full">
          <ScrollReveal>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight drop-shadow-lg">
              Our Portfolio
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-white/70 max-w-3xl mx-auto leading-relaxed">
              The companies we partner with across the globe — each one a story of momentum and growth.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* ═══════════════ ALL COMPANIES ═══════════════ */}
      <SectionWrapper>
        <ScrollReveal>
          <h2 className="font-heading text-3xl lg:text-4xl font-bold text-brand-green text-center mb-10">
            All Portfolio Companies
          </h2>
        </ScrollReveal>

        {/* ✦ 3D Detail Card — selected company ✦ */}
        {selectedCompany && (
          <ScrollReveal>
            <DetailCard3D
              company={selectedCompany}
              onClose={() => setSelectedIdx(null)}
            />
          </ScrollReveal>
        )}

        {/* 3D Floating card grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {portfolioCompanies.map((company, i) => {
            const isSelected = i === selectedIdx;
            return (
              <FloatingCard3D
                key={company.name}
                company={company}
                index={i}
                isSelected={isSelected}
                onSelect={() => setSelectedIdx(isSelected ? null : i)}
                isAnySelected={selectedIdx !== null}
              />
            );
          })}
        </div>
      </SectionWrapper>
    </>
  );
}

/* ═══════════════════════════════════════════════
   DETAIL CARD 3D — interactive 3D tilt + canvas + depth glow
   ═══════════════════════════════════════════════ */
function DetailCard3D({
  company,
  onClose,
}: {
  company: typeof portfolioCompanies[0];
  onClose: () => void;
}) {
  const { tiltRef, tilt } = useTilt3D(false);
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!tiltRef.current) return;
    const rect = tiltRef.current.getBoundingClientRect();
    setMousePos({
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    });
  }, [tiltRef]);

  const parallaxX = (mousePos.x - 0.5) * 20;
  const parallaxY = (mousePos.y - 0.5) * 20;

  return (
    <div
      ref={tiltRef}
      onMouseMove={handleMouseMove}
      className="relative mb-10 perspective-[1200px]"
    >
      {/* Glow aura */}
      <div
        className="absolute -inset-6 rounded-[32px] opacity-30 pointer-events-none transition-all duration-500"
        style={{
          background: `radial-gradient(ellipse at ${mousePos.x * 100}% ${mousePos.y * 100}%, rgba(184,200,216,0.25) 0%, transparent 60%)`,
          transform: `translate(${parallaxX * 0.5}px, ${parallaxY * 0.5}px)`,
        }}
      />

      <div
        className="relative rounded-2xl bg-white shadow-xl border border-brand-green/10 overflow-hidden transition-all duration-300 ease-out"
        style={{
          transform: `perspective(1200px) rotateX(${tilt.rx * 0.5}deg) rotateY(${tilt.ry * 0.5}deg) translateZ(10px)`,
        }}
      >
        <FeaturedDetailAnimation />

        <div className="relative z-10 p-6 sm:p-8 min-h-[220px]">
          {/* Background glass shimmer */}
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.015]"
            style={{
              background: `radial-gradient(circle at ${mousePos.x * 100}% ${mousePos.y * 100}%, #fff 0%, transparent 60%)`,
            }}
          />

          <div className="flex flex-col sm:flex-row sm:items-start gap-5 relative"
            style={{
              transform: `translate(${parallaxX * 0.3}px, ${parallaxY * 0.3}px)`,
              transition: 'transform 0.1s ease-out',
            }}
          >
            <div
              className="flex-shrink-0"
              style={{
                transform: `translate(${parallaxX * 0.8}px, ${parallaxY * 0.8}px)`,
                transition: 'transform 0.1s ease-out',
              }}
            >
              {/* Logo — transparent background, subtle shadow for depth */}
              <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center shadow-md overflow-hidden border border-brand-beige/30">
                {company.logo && company.logo.startsWith('/') ? (
                  <img src={company.logo} alt={company.name} className="w-full h-full object-contain p-2" />
                ) : (
                  <span className="font-heading text-2xl font-bold text-brand-green">
                    {company.logo || company.name.slice(0, 2).toUpperCase()}
                  </span>
                )}
              </div>
            </div>
            <div
              className="flex-1 min-w-0"
              style={{
                transform: `translate(${parallaxX * 0.5}px, ${parallaxY * 0.5}px)`,
                transition: 'transform 0.1s ease-out',
              }}
            >
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <h3 className="font-heading text-2xl sm:text-3xl font-bold text-brand-green">
                    {company.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-lg">{countryFlags[company.country] || '🌐'}</span>
                    <span className="text-sm font-semibold text-brand-green uppercase tracking-wider">
                      {company.country}
                    </span>
                    <span className="text-brand-black/20">|</span>
                    <span className="text-sm font-medium text-brand-green/70">
                      {company.industry}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  {company.linkedin && (
                    <a href={company.linkedin} target="_blank" rel="noopener noreferrer"
                      className="w-9 h-9 rounded-full bg-brand-blue/15 flex items-center justify-center text-brand-green hover:bg-brand-blue hover:text-white transition-all duration-300 cursor-pointer">
                      <LinkedInIcon className="w-4 h-4" />
                    </a>
                  )}
                  {company.website && (
                    <a href={company.website} target="_blank" rel="noopener noreferrer"
                      className="w-9 h-9 rounded-full bg-brand-green/10 flex items-center justify-center text-brand-green/60 hover:bg-brand-green hover:text-white transition-all duration-300 cursor-pointer">
                      <ExternalLinkIcon className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>

              <p
                className="mt-4 text-brand-green/80 leading-relaxed text-sm sm:text-base"
                style={{
                  textShadow: `${parallaxX * 0.05}px ${parallaxY * 0.05}px 1px rgba(22,42,34,0.04)`,
                }}
              >
                {company.extendedDescription || company.description}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-brand-black/5 flex items-center justify-center text-brand-black/40 hover:bg-brand-black/10 hover:text-brand-black transition-all duration-200 z-20 cursor-pointer"
            aria-label="Close details"
            style={{
              transform: `translate(${parallaxX * 0.2}px, ${parallaxY * 0.2}px)`,
            }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <path d="M3 3l8 8M11 3l-8 8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   FLOATING CARD 3D — mouse-tilt + float + depth hover
   ═══════════════════════════════════════════════ */
function FloatingCard3D({
  company, index, isSelected, onSelect, isAnySelected,
}: {
  company: typeof portfolioCompanies[0];
  index: number;
  isSelected: boolean;
  onSelect: () => void;
  isAnySelected: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [yOffset, setYOffset] = useState(0);
  const [driftX, setDriftX] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [localTilt, setLocalTilt] = useState({ rx: 0, ry: 0 });
  const [mouseInside, setMouseInside] = useState(false);

  useEffect(() => {
    if (isSelected) return;
    const speed = 0.25 + (index % 5) * 0.06;
    const amplitude = 2 + (index % 3) * 0.8;
    const driftSpeed = 0.15 + (index % 4) * 0.04;
    const driftAmplitude = 1.5 + (index % 4) * 0.5;
    const phase = index * 0.9;
    const rotPhase = index * 0.5;
    let raf: number;
    let start = performance.now();
    const tick = () => {
      const t = (performance.now() - start) / 1000;
      setYOffset(Math.sin(t * speed + phase) * amplitude);
      setDriftX(Math.sin(t * driftSpeed + phase * 1.3) * driftAmplitude);
      setRotation(Math.sin(t * speed * 0.3 + rotPhase) * 0.6);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [index, isSelected]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setLocalTilt({ rx: -y * 15, ry: x * 15 });
    setMouseInside(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setLocalTilt({ rx: 0, ry: 0 });
    setMouseInside(false);
  }, []);

  const tiltX = localTilt.rx;
  const tiltY = localTilt.ry;

  return (
    <ScrollReveal delay={index * 40}>
      <div
        ref={cardRef}
        onClick={onSelect}
        onKeyDown={(e) => { if (e.key === 'Enter') onSelect(); }}
        role="button"
        tabIndex={0}
        aria-label={`View ${company.name}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={`relative rounded-xl border-2 cursor-pointer overflow-hidden transition-all duration-500 ${
          isSelected
            ? 'border-brand-green shadow-[0_8px_30px_rgba(22,42,34,0.2)] bg-white'
            : isAnySelected
              ? 'border-brand-beige/60 shadow-sm hover:border-brand-green/40 bg-white/80'
              : 'border-brand-beige/60 shadow-sm hover:border-brand-green/40 bg-white'
        }`}
        style={{
          perspective: '800px',
          transform: isSelected
            ? 'perspective(800px) rotateX(0deg) rotateY(0deg) translateZ(0px)'
            : `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateX(${driftX}px) translateY(${yOffset}px) translateZ(${mouseInside ? 15 : 0}px)`,
          transition: isSelected
            ? 'transform 0.5s cubic-bezier(0.23,1,0.32,1), box-shadow 0.5s ease, border-color 0.3s ease'
            : 'box-shadow 0.3s ease, border-color 0.3s ease',
        }}
      >
        {isSelected && (
          <div className="h-1 w-full bg-gradient-to-r from-brand-blue to-brand-green/60" />
        )}

        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <PortfolioCardAnimation industry={company.industry} />
        </div>

        <div
          className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${
            mouseInside && !isSelected ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            background: `radial-gradient(circle at ${50 + tiltY * 3}% ${50 + tiltX * 3}%, rgba(184,200,216,0.12) 0%, transparent 60%)`,
          }}
        />

        <div className="relative p-3 lg:p-4 z-10">
          {/* Logo — transparent bg with subtle border */}
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-all duration-300 overflow-hidden bg-white border ${
              isSelected
                ? 'border-brand-green/20 shadow-md'
                : 'border-brand-beige/30 shadow-sm'
            }`}
          >
            {company.logo && company.logo.startsWith('/') ? (
              <img src={company.logo} alt={company.name} className="w-full h-full object-contain p-1.5" />
            ) : (
              <span className="font-heading text-sm font-bold text-brand-green">
                {company.logo || company.name.slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>

          <h4 className={`font-heading text-sm font-bold truncate transition-colors duration-300 ${
            isSelected ? 'text-brand-green' : 'text-brand-green/90'
          }`}>
            {company.name}
          </h4>

          <div className="flex items-center gap-1.5 mt-1.5">
            <span className="text-xs">{countryFlags[company.country] || '🌐'}</span>
            <span className={`text-[10px] uppercase tracking-wider truncate font-semibold ${
              isSelected ? 'text-brand-green' : 'text-brand-green/60'
            }`}>
              {company.industry}
            </span>
          </div>

          <div className={`overflow-hidden transition-all duration-500 ease-out ${
            isSelected ? 'max-h-32 opacity-100 mt-3' : 'max-h-0 opacity-0'
          }`}>
            <p className="text-xs leading-relaxed text-brand-green/70 border-t border-brand-green/10 pt-3">
              {company.description}
            </p>
          </div>
        </div>

        {isSelected && (
          <div className="absolute top-2 right-2 z-20">
            <span className="block w-2 h-2 rounded-full bg-brand-green"
              style={{
                animation: 'pulse 1.5s ease-in-out infinite',
              }}
            />
          </div>
        )}
      </div>
    </ScrollReveal>
  );
}