import { useState, useRef, useEffect } from 'react';
import PageMeta from '../components/PageMeta';
import ScrollReveal from '../components/ScrollReveal';
import SectorsConstellation3D from '../components/SectorsConstellation3D';
import { sectors } from '../data/siteContent';
import type { Sector } from '../data/siteContent';

/* ═══════════════════════════════════════════════
   3D MATH HELPERS (shared)
   ═══════════════════════════════════════════════ */
type V3 = [number, number, number];

function rotX3(_v: V3, _a: number): V3 { const c=Math.cos(_a),s=Math.sin(_a); return [_v[0],_v[1]*c-_v[2]*s,_v[1]*s+_v[2]*c]; }
function rotY3(_v: V3, _a: number): V3 { const c=Math.cos(_a),s=Math.sin(_a); return [_v[0]*c+_v[2]*s,_v[1],-_v[0]*s+_v[2]*c]; }
function rotZ3(_v: V3, _a: number): V3 { const c=Math.cos(_a),s=Math.sin(_a); return [_v[0]*c-_v[1]*s,_v[0]*s+_v[1]*c,_v[2]]; }
function proj3(_v: V3, _cx: number, _cy: number, _fov: number): [number,number,number] { const _s=_fov/(_fov+_v[2]); return [_cx+_v[0]*_s,_cy-_v[1]*_s,_s]; }

/* ═══════════════════════════════════════════════
   SCENE 0: REAL ESTATE — 3D City Skyline
   Drie prominente gebouwen met gouden ramen,
   energie-partikels, bouwkraan en maan.
   ═══════════════════════════════════════════════ */
function SceneRealEstate() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1, animId = 0;
    let t = 0, lastTs = 0;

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

    interface Bldg { bx: number; bw: number; bh: number; windows: number; phase: number; }
    const buildings: Bldg[] = [
      { bx: 0.20, bw: 0.21, bh: 0.70, windows: 10, phase: 0 },
      { bx: 0.48, bw: 0.19, bh: 0.82, windows: 12, phase: 1.4 },
      { bx: 0.72, bw: 0.18, bh: 0.62, windows: 9, phase: 2.8 },
    ];

    const particles: { x: number; y: number; vy: number; size: number; alpha: number; phase: number; hue: number }[] = [];
    for (let i = 0; i < 40; i++) {
      particles.push({
        x: 0.05 + Math.random() * 0.90, y: 0.2 + Math.random() * 0.80,
        vy: -0.0004 - Math.random() * 0.0012, size: 1.5 + Math.random() * 4.5,
        alpha: 0.25 + Math.random() * 0.55, phase: Math.random() * Math.PI * 2,
        hue: Math.random() < 0.6 ? 40 : Math.random() < 0.5 ? 200 : 158,
      });
    }

    const sparkles: { x: number; y: number; vx: number; vy: number; size: number; phase: number }[] = [];
    for (let i = 0; i < 30; i++) {
      sparkles.push({
        x: Math.random(), y: Math.random(),
        vx: (Math.random() - 0.5) * 0.003, vy: -0.001 - Math.random() * 0.003,
        size: 1 + Math.random() * 3, phase: Math.random() * Math.PI * 2,
      });
    }

    const craneBaseX = 0.30;

    const draw = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.1);
      lastTs = ts; t += dt;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2, cy = h / 2;
      const scl = Math.min(w, h) * 0.95;

      // Sky
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#1a2a3a'); sky.addColorStop(0.5, '#1e3348'); sky.addColorStop(1, '#162A22');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

      // Moon
      const moonX = cx + scl * 0.32, moonY = cy - scl * 0.28;
      const moonGlow = ctx.createRadialGradient(moonX, moonY, scl * 0.02, moonX, moonY, scl * 0.25);
      moonGlow.addColorStop(0, 'rgba(255,245,220,0.40)');
      moonGlow.addColorStop(0.2, 'rgba(255,235,200,0.18)');
      moonGlow.addColorStop(0.5, 'rgba(210,190,150,0.05)');
      moonGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = moonGlow; ctx.beginPath(); ctx.arc(moonX, moonY, scl * 0.25, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,248,230,0.85)'; ctx.beginPath(); ctx.arc(moonX, moonY, scl * 0.06, 0, Math.PI * 2); ctx.fill();

      // Ground
      const groundY = cy + scl * 0.38;
      const ground = ctx.createLinearGradient(0, groundY - scl * 0.03, 0, h);
      ground.addColorStop(0, '#1a3028'); ground.addColorStop(1, '#111a14');
      ctx.fillStyle = ground; ctx.fillRect(0, groundY, w, h - groundY);
      const gline = ctx.createLinearGradient(0, groundY - 2, 0, groundY + 6);
      gline.addColorStop(0, 'transparent'); gline.addColorStop(0.5, 'rgba(210,175,110,0.25)'); gline.addColorStop(1, 'transparent');
      ctx.fillStyle = gline; ctx.fillRect(0, groundY - 2, w, 8);

      const sorted = [...buildings].sort((a, b) => a.bx - b.bx);

      for (const b of sorted) {
        const left = cx + (b.bx - 0.5) * scl - (b.bw * scl) / 2;
        const bwidth = b.bw * scl;
        const bheight = b.bh * scl;
        const top = groundY - bheight;

        const bodyGrad = ctx.createLinearGradient(left, 0, left + bwidth, 0);
        bodyGrad.addColorStop(0, '#2a3a4a'); bodyGrad.addColorStop(0.3, '#3a4e62');
        bodyGrad.addColorStop(0.7, '#2e4254'); bodyGrad.addColorStop(1, '#1e2e3a');
        ctx.fillStyle = bodyGrad;
        const br = Math.min(bwidth * 0.06, 8);
        ctx.beginPath();
        ctx.moveTo(left + br, top); ctx.lineTo(left + bwidth - br, top);
        ctx.arcTo(left + bwidth, top, left + bwidth, top + br, br);
        ctx.lineTo(left + bwidth, groundY); ctx.lineTo(left, groundY);
        ctx.lineTo(left, top + br); ctx.arcTo(left, top, left + br, top, br);
        ctx.closePath(); ctx.fill();

        ctx.beginPath(); ctx.moveTo(left, top + br); ctx.lineTo(left, groundY);
        ctx.strokeStyle = 'rgba(184,200,216,0.25)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(left + bwidth, top + br); ctx.lineTo(left + bwidth, groundY);
        ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(left, top); ctx.lineTo(left + bwidth, top);
        ctx.strokeStyle = 'rgba(210,175,110,0.45)'; ctx.lineWidth = 2.5; ctx.stroke();

        // Windows
        const winCols = 3, winRows = b.windows;
        const mx = bwidth * 0.12, mt = bheight * 0.06, mb = bheight * 0.06;
        const aw = bwidth - mx * 2, ah = bheight - mt - mb;
        const winW = aw / winCols * 0.55, winH = ah / winRows * 0.55;
        const gx = aw / winCols, gy = ah / winRows;

        for (let row = 0; row < winRows; row++) {
          for (let col = 0; col < winCols; col++) {
            const winLit = Math.sin(t * 0.7 + row * 0.8 + col * 0.6 + b.phase) > -0.15;
            const winPulse = Math.abs(Math.sin(t * 0.55 + row * 0.5 + col + b.phase));
            const wx = left + mx + col * gx + gx / 2;
            const wy = top + mt + row * gy + gy / 2;
            const ws = Math.min(winW, winH) * 0.9;
            if (winLit && ws > 2) {
              const wg = ctx.createRadialGradient(wx, wy, 0, wx, wy, ws * 1.4);
              wg.addColorStop(0, `rgba(255,220,140,${0.55 + winPulse * 0.35})`);
              wg.addColorStop(0.4, `rgba(240,190,100,${0.35 + winPulse * 0.25})`);
              wg.addColorStop(1, 'transparent');
              ctx.fillStyle = wg;
              ctx.fillRect(wx - ws * 1.5, wy - ws * 1.5, ws * 3, ws * 3);
              ctx.fillStyle = `rgba(255,240,200,${0.7 + winPulse * 0.25})`;
              ctx.fillRect(wx - ws * 0.45, wy - ws * 0.55, ws * 0.9, ws * 1.1);
              ctx.fillStyle = `rgba(255,255,240,${0.85 + winPulse * 0.15})`;
              ctx.fillRect(wx - ws * 0.18, wy - ws * 0.22, ws * 0.36, ws * 0.44);
            } else if (ws > 2) {
              ctx.fillStyle = 'rgba(10,18,28,0.55)';
              ctx.fillRect(wx - ws * 0.5, wy - ws * 0.55, ws, ws * 1.1);
            }
          }
        }

        // Roof antenna
        const antX = left + bwidth / 2;
        const antPulse = Math.sin(t * 0.45 + b.phase) * 0.5 + 0.5;
        const antGlow = ctx.createRadialGradient(antX, top, 0, antX, top, scl * 0.04);
        antGlow.addColorStop(0, `rgba(255,60,40,${0.5 + antPulse * 0.4})`);
        antGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = antGlow; ctx.beginPath(); ctx.arc(antX, top, scl * 0.04, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(255,80,60,${0.8 + antPulse * 0.2})`;
        ctx.beginPath(); ctx.arc(antX, top - 1, scl * 0.008, 0, Math.PI * 2); ctx.fill();
      }

      // Crane
      const craneX = cx + (craneBaseX - 0.5) * scl;
      const craneTop = cy - scl * 0.42;
      ctx.beginPath(); ctx.moveTo(craneX, groundY); ctx.lineTo(craneX, craneTop);
      ctx.strokeStyle = 'rgba(184,200,216,0.40)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(craneX - scl * 0.08, craneTop + scl * 0.06); ctx.lineTo(craneX, craneTop); ctx.lineTo(craneX + scl * 0.14, craneTop);
      ctx.strokeStyle = 'rgba(184,200,216,0.45)'; ctx.lineWidth = 2.5; ctx.stroke();
      const hookY = craneTop + scl * 0.06 + Math.sin(t * 0.3) * scl * 0.04;
      ctx.beginPath(); ctx.moveTo(craneX - scl * 0.08, hookY); ctx.lineTo(craneX - scl * 0.08, hookY + scl * 0.06);
      ctx.strokeStyle = 'rgba(210,175,110,0.6)'; ctx.lineWidth = 1.5; ctx.setLineDash([2, 4]); ctx.lineDashOffset = -t * 20; ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(210,175,110,0.7)'; ctx.beginPath(); ctx.arc(craneX - scl * 0.08, hookY + scl * 0.06, scl * 0.012, 0, Math.PI * 2); ctx.fill();

      // Rising particles
      for (const p of particles) {
        p.y += p.vy;
        if (p.y < 0.02) { p.y = 0.85 + Math.random() * 0.15; p.x = 0.05 + Math.random() * 0.90; }
        const px = cx + (p.x - 0.5) * scl * 1.05;
        const py = cy + (p.y - 0.5) * scl * 0.85;
        const pulse = Math.sin(t * 0.8 + p.phase) * 0.4 + 0.6;
        if (p.hue === 40) {
          const pg = ctx.createRadialGradient(px, py, 0, px, py, p.size * 5);
          pg.addColorStop(0, `rgba(255,210,120,${p.alpha * pulse * 0.7})`);
          pg.addColorStop(0.5, `rgba(240,180,80,${p.alpha * pulse * 0.35})`);
          pg.addColorStop(1, 'transparent');
          ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, p.size * 5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(255,240,200,${p.alpha * pulse})`;
        } else if (p.hue === 200) {
          const pg = ctx.createRadialGradient(px, py, 0, px, py, p.size * 4);
          pg.addColorStop(0, `rgba(180,210,240,${p.alpha * pulse * 0.6})`);
          pg.addColorStop(1, 'transparent');
          ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, p.size * 4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(210,230,250,${p.alpha * pulse})`;
        } else {
          const pg = ctx.createRadialGradient(px, py, 0, px, py, p.size * 3);
          pg.addColorStop(0, `rgba(80,160,110,${p.alpha * pulse * 0.5})`);
          pg.addColorStop(1, 'transparent');
          ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, p.size * 3, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(100,180,130,${p.alpha * pulse})`;
        }
        ctx.beginPath(); ctx.arc(px, py, p.size * 0.8, 0, Math.PI * 2); ctx.fill();
      }

      // Sparkles
      for (const s of sparkles) {
        s.x += s.vx; s.y += s.vy;
        if (s.x < 0) s.x = 1; if (s.x > 1) s.x = 0;
        if (s.y < 0.02) s.y = 0.88; if (s.y > 0.9) s.y = 0.05;
        const sx = cx + (s.x - 0.5) * scl * 1.1;
        const sy = cy + (s.y - 0.5) * scl * 0.9;
        const pulse = Math.sin(t * 0.9 + s.phase) * 0.5 + 0.5;
        const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, s.size * 5);
        sg.addColorStop(0, `rgba(255,240,200,${0.35 * pulse})`);
        sg.addColorStop(0.5, `rgba(210,180,130,${0.18 * pulse})`);
        sg.addColorStop(1, 'transparent');
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, s.size * 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(255,255,245,${0.55 * pulse})`;
        ctx.beginPath(); ctx.arc(sx, sy, s.size * 0.7, 0, Math.PI * 2); ctx.fill();
      }

      // Ground reflections
      for (const b of sorted) {
        const left = cx + (b.bx - 0.5) * scl - (b.bw * scl) / 2;
        const bwidth = b.bw * scl, bheight = b.bh * scl;
        const reflGrad = ctx.createLinearGradient(0, groundY, 0, groundY + bheight * 0.25);
        reflGrad.addColorStop(0, 'rgba(42,58,74,0.18)'); reflGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = reflGrad; ctx.fillRect(left, groundY, bwidth, bheight * 0.25);
      }

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(animId); ro.disconnect(); };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />;
}

/* ═══════════════════════════════════════════════
   SCENE 1: DISTRIBUTED COMPUTE — Server Grid
   5×5 grid van compute nodes met electric blue
   verbindingen, data packets, activiteitspulsen
   en een centrale orchestrator node.
   ═══════════════════════════════════════════════ */
function SceneAI() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1, animId = 0;
    let t = 0, lastTs = 0;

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

    const gridCols = 5, gridRows = 5;
    const nodes: { gx: number; gy: number; size: number; phase: number; freq: number; hue: number; connections: [number,number][] }[] = [];
    for (let row = 0; row < gridRows; row++) {
      for (let col = 0; col < gridCols; col++) {
        const isCorner = (row === 0 || row === gridRows - 1) && (col === 0 || col === gridCols - 1);
        if (isCorner && Math.random() > 0.3) continue;
        nodes.push({
          gx: col, gy: row, size: 0.6 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2, freq: 0.3 + Math.random() * 0.9,
          hue: row < 2 ? 200 : row > 2 ? 158 : 40, connections: [],
        });
      }
    }

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].gx - nodes[j].gx, dy = nodes[i].gy - nodes[j].gy;
        if (Math.sqrt(dx*dx+dy*dy) <= 1.5 && Math.random() < 0.55) {
          nodes[i].connections.push([j, Math.sqrt(dx*dx+dy*dy)]);
          nodes[j].connections.push([i, Math.sqrt(dx*dx+dy*dy)]);
        }
      }
    }

    interface Packet { fromIdx: number; toIdx: number; progress: number; speed: number; alpha: number; phase: number; size: number; }
    const packets: Packet[] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (const [toIdx] of nodes[i].connections) {
        if (Math.random() < 0.18) {
          packets.push({
            fromIdx: i, toIdx, progress: Math.random(), speed: 0.003 + Math.random() * 0.012,
            alpha: 0.35 + Math.random() * 0.55, phase: Math.random() * Math.PI * 2, size: 1.5 + Math.random() * 3.5,
          });
        }
      }
    }

    const ambient: { x: number; y: number; vx: number; vy: number; size: number; phase: number; alpha: number; hue: number }[] = [];
    for (let i = 0; i < 35; i++) {
      ambient.push({
        x: Math.random(), y: Math.random(), vx: (Math.random()-0.5)*0.003, vy: (Math.random()-0.5)*0.003,
        size: 1+Math.random()*3, phase: Math.random()*Math.PI*2, alpha: 0.2+Math.random()*0.4,
        hue: [200,200,40,158,170][Math.floor(Math.random()*5)],
      });
    }

    const draw = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.1);
      lastTs = ts; t += dt;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2, cy = h / 2;
      const scl = Math.min(w, h) * 0.88;

      const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, scl * 0.8);
      bg.addColorStop(0, '#141e28'); bg.addColorStop(0.5, '#0f1820'); bg.addColorStop(1, '#0a1016');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      const cellW = scl * 0.30, cellH = scl * 0.30;
      const gridW = cellW * (gridCols - 1), gridH = cellH * (gridRows - 1);
      const ox = cx - gridW / 2, oy = cy - gridH / 2;

      const nodePositions = nodes.map(n => ({
        x: ox + n.gx * cellW + Math.sin(t * 0.4 + n.phase) * scl * 0.012,
        y: oy + n.gy * cellH + Math.cos(t * 0.35 + n.phase) * scl * 0.012,
      }));

      // Connections
      for (let i = 0; i < nodes.length; i++) {
        for (const [j] of nodes[i].connections) {
          if (j < i) continue;
          const waveActive = Math.sin(t * 0.5 + i * 0.3 + j * 0.4) * 0.5 + 0.5;
          const ni = nodePositions[i], nj = nodePositions[j];
          ctx.beginPath(); ctx.moveTo(ni.x, ni.y); ctx.lineTo(nj.x, nj.y);
          ctx.strokeStyle = `rgba(100,180,220,${0.08 + waveActive * 0.08})`;
          ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(ni.x, ni.y); ctx.lineTo(nj.x, nj.y);
          ctx.strokeStyle = `rgba(140,210,245,${0.18 + waveActive * 0.22})`;
          ctx.lineWidth = 0.7; ctx.stroke();
          const dotProg = (t * 0.6 + i * 0.7) % 1;
          const dx = ni.x + (nj.x - ni.x) * dotProg, dy = ni.y + (nj.y - ni.y) * dotProg;
          const ddGlow = ctx.createRadialGradient(dx, dy, 0, dx, dy, 2.5);
          ddGlow.addColorStop(0, 'rgba(200,235,255,0.7)'); ddGlow.addColorStop(1, 'transparent');
          ctx.fillStyle = ddGlow; ctx.beginPath(); ctx.arc(dx, dy, 2.5, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Data packets
      for (const pkt of packets) {
        pkt.progress += pkt.speed; if (pkt.progress > 1) pkt.progress -= 1;
        const ni = nodePositions[pkt.fromIdx], nj = nodePositions[pkt.toIdx];
        const px = ni.x + (nj.x - ni.x) * pkt.progress;
        const py = ni.y + (nj.y - ni.y) * pkt.progress + Math.sin(pkt.progress * Math.PI) * 3;
        const pulse = Math.sin(t * 1.1 + pkt.phase) * 0.3 + 0.7;
        const pg = ctx.createRadialGradient(px, py, 0, px, py, pkt.size * 4);
        pg.addColorStop(0, `rgba(255,220,140,${pkt.alpha * pulse * 0.7})`);
        pg.addColorStop(0.3, `rgba(140,210,245,${pkt.alpha * pulse * 0.45})`);
        pg.addColorStop(1, 'transparent');
        ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, pkt.size * 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(255,255,245,${pkt.alpha * pulse})`;
        ctx.beginPath(); ctx.arc(px, py, pkt.size * 0.7, 0, Math.PI * 2); ctx.fill();
      }

      // Nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i], pos = nodePositions[i];
        const pulse = Math.sin(t * n.freq + n.phase) * 0.35 + 0.65;
        const actPulse = Math.sin(t * 0.7 + n.phase) * 0.4 + 0.6;
        const nodeR = n.size * scl * 0.035;

        const ng = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, nodeR * 5);
        if (n.hue === 200) {
          ng.addColorStop(0, `rgba(100,190,230,${0.22+pulse*0.14})`);
          ng.addColorStop(0.4, `rgba(60,150,200,${0.12+pulse*0.08})`);
        } else if (n.hue === 158) {
          ng.addColorStop(0, `rgba(60,170,110,${0.22+pulse*0.14})`);
          ng.addColorStop(0.4, `rgba(40,130,80,${0.12+pulse*0.08})`);
        } else {
          ng.addColorStop(0, `rgba(240,180,80,${0.25+pulse*0.15})`);
          ng.addColorStop(0.4, `rgba(210,150,50,${0.12+pulse*0.08})`);
        }
        ng.addColorStop(1, 'transparent');
        ctx.fillStyle = ng; ctx.beginPath(); ctx.arc(pos.x, pos.y, nodeR * 5, 0, Math.PI * 2); ctx.fill();

        if (actPulse > 0.5) {
          ctx.beginPath(); ctx.arc(pos.x, pos.y, nodeR * 2.5, 0, Math.PI * 2);
          ctx.strokeStyle = n.hue === 200 ? `rgba(140,210,245,${actPulse*0.4})`
            : n.hue === 158 ? `rgba(80,180,120,${actPulse*0.4})` : `rgba(240,180,80,${actPulse*0.4})`;
          ctx.lineWidth = 1.5; ctx.setLineDash([3, 5]); ctx.lineDashOffset = -t * 25 + n.phase * 10; ctx.stroke(); ctx.setLineDash([]);
        }

        const bodyGrad = ctx.createRadialGradient(pos.x-nodeR*0.2, pos.y-nodeR*0.2, 0, pos.x, pos.y, nodeR);
        if (n.hue === 200) {
          bodyGrad.addColorStop(0, 'rgba(200,230,250,0.85)');
          bodyGrad.addColorStop(0.6, 'rgba(80,170,210,0.65)');
          bodyGrad.addColorStop(1, 'rgba(30,100,150,0.5)');
        } else if (n.hue === 158) {
          bodyGrad.addColorStop(0, 'rgba(180,230,200,0.8)');
          bodyGrad.addColorStop(0.6, 'rgba(60,160,100,0.6)');
          bodyGrad.addColorStop(1, 'rgba(20,90,50,0.5)');
        } else {
          bodyGrad.addColorStop(0, 'rgba(255,230,180,0.85)');
          bodyGrad.addColorStop(0.6, 'rgba(230,170,60,0.65)');
          bodyGrad.addColorStop(1, 'rgba(160,110,30,0.5)');
        }
        ctx.fillStyle = bodyGrad; ctx.beginPath(); ctx.arc(pos.x, pos.y, nodeR, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(255,255,255,${0.6+pulse*0.35})`;
        ctx.beginPath(); ctx.arc(pos.x, pos.y, nodeR*0.35, 0, Math.PI*2); ctx.fill();
      }

      // Central orchestrator
      const centerNode = nodePositions[Math.floor(nodes.length / 2)];
      const orchPulse = Math.sin(t * 0.5) * 0.35 + 0.65;
      for (let r = 0; r < 4; r++) {
        const rr = scl * (0.08 + r * 0.06) * orchPulse;
        ctx.beginPath(); ctx.arc(centerNode.x, centerNode.y, rr, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,210,130,${0.18 - r * 0.04})`;
        ctx.lineWidth = 1.2; ctx.setLineDash([2, 5]); ctx.lineDashOffset = -t * 35 * (r + 1); ctx.stroke(); ctx.setLineDash([]);
      }
      const orchGlow = ctx.createRadialGradient(centerNode.x, centerNode.y, 0, centerNode.x, centerNode.y, scl * 0.12);
      orchGlow.addColorStop(0, `rgba(255,200,100,${0.25*orchPulse})`);
      orchGlow.addColorStop(0.5, `rgba(200,160,60,${0.10*orchPulse})`);
      orchGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = orchGlow; ctx.beginPath(); ctx.arc(centerNode.x, centerNode.y, scl*0.12, 0, Math.PI*2); ctx.fill();

      // Ambient particles
      for (const a of ambient) {
        a.x += a.vx; a.y += a.vy;
        if (a.x<0.02) a.x=0.98; if (a.x>0.98) a.x=0.02;
        if (a.y<0.02) a.y=0.98; if (a.y>0.98) a.y=0.02;
        const ax = cx+(a.x-0.5)*scl*1.05, ay = cy+(a.y-0.5)*scl*1.05;
        const pulse = Math.sin(t*0.7+a.phase)*0.4+0.6;
        const ag = ctx.createRadialGradient(ax, ay, 0, ax, ay, a.size*4);
        if (a.hue===200) ag.addColorStop(0, `rgba(140,210,245,${a.alpha*pulse*0.5})`);
        else if (a.hue===40) ag.addColorStop(0, `rgba(255,200,120,${a.alpha*pulse*0.5})`);
        else ag.addColorStop(0, `rgba(80,170,110,${a.alpha*pulse*0.4})`);
        ag.addColorStop(1, 'transparent');
        ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(ax, ay, a.size*4, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = a.hue===200?`rgba(200,235,255,${a.alpha*pulse})`:a.hue===40?`rgba(255,230,180,${a.alpha*pulse})`:`rgba(120,190,140,${a.alpha*pulse})`;
        ctx.beginPath(); ctx.arc(ax, ay, a.size*0.6, 0, Math.PI*2); ctx.fill();
      }

      // Subtle grid lines
      for (let row = 0; row <= gridRows; row++) {
        const gy = oy + row * cellH;
        ctx.beginPath(); ctx.moveTo(ox, gy); ctx.lineTo(ox + gridW, gy);
        ctx.strokeStyle = 'rgba(100,160,200,0.03)'; ctx.lineWidth = 0.4; ctx.stroke();
      }
      for (let col = 0; col <= gridCols; col++) {
        const gx = ox + col * cellW;
        ctx.beginPath(); ctx.moveTo(gx, oy); ctx.lineTo(gx, oy + gridH);
        ctx.strokeStyle = 'rgba(100,160,200,0.03)'; ctx.lineWidth = 0.4; ctx.stroke();
      }

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(animId); ro.disconnect(); };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />;
}

/* ═══════════════════════════════════════════════
   SCENE 2: LIFE SCIENCE — DNA helix
   ═══════════════════════════════════════════════ */
function SceneLifeScience() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, animId: number;
    const resize = () => { w = canvas.offsetWidth; h = canvas.offsetHeight; canvas.width = w * 2; canvas.height = h * 2; };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const basePairs = 14;
    const molecules: { angle: number; speed: number; dist: number; size: number; alpha: number; hue: number; phase: number }[] = [];
    for (let i = 0; i < 18; i++) {
      molecules.push({ angle: Math.random()*Math.PI*2, speed: (Math.random()>0.5?1:-1)*(0.008+Math.random()*0.015), dist: 0.08+Math.random()*0.55, size: 2.5+Math.random()*5, alpha: 0.12+Math.random()*0.25, hue: i%3===0?200:i%3===1?158:40, phase: Math.random()*Math.PI*2 });
    }

    let t = 0;
    const draw = () => {
      t += 0.022;
      const w2 = canvas.width/2, h2 = canvas.height/2;
      const scale = Math.min(w2, h2) * 0.92;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = w2, cy = h2;

      const cellGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, scale*1.05);
      cellGrad.addColorStop(0, `hsla(200,30%,65%,${0.06+Math.sin(t*0.3)*0.03})`);
      cellGrad.addColorStop(0.3, 'hsla(158,30%,32%,0.07)');
      cellGrad.addColorStop(0.7, 'hsla(200,25%,75%,0.05)');
      cellGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = cellGrad; ctx.fillRect(0, 0, canvas.width, canvas.height);

      const cellPulse = Math.sin(t*0.4)*0.04+1;
      ctx.beginPath(); ctx.ellipse(cx, cy, scale*0.7*cellPulse, scale*0.65*cellPulse, 0, 0, Math.PI*2);
      ctx.strokeStyle = `hsla(200,28%,78%,${0.14+Math.sin(t*0.35)*0.06})`;
      ctx.lineWidth = 1; ctx.setLineDash([5,12]); ctx.lineDashOffset = -t*18; ctx.stroke(); ctx.setLineDash([]);

      for (let i = 0; i < basePairs; i++) {
        const yRatio = 0.08+(i/(basePairs-1))*0.84;
        const y = cy-scale*0.5+yRatio*scale;
        const angle = t*0.8+i*0.55;
        const offset = Math.sin(angle)*scale*0.32;
        const x1 = cx+offset, x2 = cx+Math.sin(angle+Math.PI)*scale*0.32;
        const isAT = i%2===0;
        const breath = Math.sin(t*0.6+i*0.5)*4;
        const baseAlpha = 0.3+Math.sin(t*0.8+i)*0.12;

        ctx.beginPath(); ctx.moveTo(x1, y+breath); ctx.lineTo(x2, y+breath);
        ctx.strokeStyle = `hsla(${isAT?200:158},${isAT?'28%':'30%'},${isAT?'78%':'42%'},${baseAlpha+0.18})`;
        ctx.lineWidth = 1.2+Math.sin(t*0.6+i)*0.5; ctx.stroke();
        ctx.beginPath(); ctx.arc((x1+x2)/2, y+breath, 2.5, 0, Math.PI*2);
        ctx.fillStyle = `hsla(40,25%,88%,${0.22+Math.sin(t*0.8+i)*0.12})`; ctx.fill();

        for (const side of [0, 1]) {
          const nx = side===0?x1:x2;
          const fillHue = side===0?(isAT?200:158):(isAT?158:200);
          const r = 5+Math.sin(t*0.8+i)*1.2;
          const ng = ctx.createRadialGradient(nx, y+breath, 0, nx, y+breath, r*4);
          ng.addColorStop(0, `hsla(${fillHue},30%,60%,${baseAlpha*0.9})`);
          ng.addColorStop(1, 'transparent');
          ctx.fillStyle = ng; ctx.beginPath(); ctx.arc(nx, y+breath, r*4, 0, Math.PI*2); ctx.fill();
          ctx.beginPath(); ctx.arc(nx, y+breath, r, 0, Math.PI*2);
          ctx.fillStyle = `hsla(${fillHue},30%,${fillHue===200?'78%':'42%'},${baseAlpha+0.25})`; ctx.fill();
          ctx.strokeStyle = `hsla(158,25%,35%,${baseAlpha*0.8})`; ctx.lineWidth = 0.6; ctx.stroke();
        }

        ctx.font = `${Math.min(w2,h2)*0.035}px monospace`;
        ctx.fillStyle = `hsla(${isAT?200:158},28%,${isAT?'82%':'48%'},${0.22+Math.sin(t*0.5+i)*0.1})`;
        ctx.textAlign = 'center';
        ctx.fillText(isAT?'A':'G', x1-8, y+breath+4);
        ctx.fillText(isAT?'T':'C', x2+8, y+breath+4);
      }

      for (const gi of [1,3,5,8,10,12]) {
        const yRatio = 0.08+(gi/(basePairs-1))*0.84;
        const y = cy-scale*0.5+yRatio*scale;
        const angle = t*0.8+gi*0.55;
        const x1 = cx+Math.sin(angle)*scale*0.32, x2 = cx+Math.sin(angle+Math.PI)*scale*0.32;
        const breath = Math.sin(t*0.6+gi*0.5)*4, glow = Math.sin(t*0.5+gi)*0.5+0.5;
        ctx.beginPath(); ctx.moveTo(x1-10,y+breath); ctx.lineTo(x2+10,y+breath);
        ctx.strokeStyle = `hsla(40,28%,88%,${0.14+glow*0.12})`; ctx.lineWidth = 2.5+glow;
        ctx.shadowColor = 'hsla(40,28%,82%,0.3)'; ctx.shadowBlur = 12; ctx.stroke(); ctx.shadowBlur = 0;
      }

      for (const strand of [0,1]) {
        const phaseOff = strand===0?0:Math.PI;
        ctx.beginPath();
        for (let i = 0; i < basePairs; i++) {
          const yRatio = 0.08+(i/(basePairs-1))*0.84;
          const y = cy-scale*0.5+yRatio*scale;
          const x = cx+Math.sin(t*0.8+i*0.55+phaseOff)*scale*0.32;
          const breath = Math.sin(t*0.6+i*0.5)*4;
          if (i===0) ctx.moveTo(x, y+breath); else ctx.lineTo(x, y+breath);
        }
        ctx.strokeStyle = `hsla(158,30%,32%,${0.14+Math.sin(t*0.5+strand)*0.06})`;
        ctx.lineWidth = 1.2; ctx.setLineDash([4,8]); ctx.lineDashOffset = -t*20+strand*12; ctx.stroke(); ctx.setLineDash([]);
      }

      for (const mol of molecules) {
        mol.angle += mol.speed;
        const mx = cx+Math.cos(mol.angle)*mol.dist*scale, my = cy+Math.sin(mol.angle*0.8)*mol.dist*scale*0.7;
        const pulse = Math.sin(t*0.8+mol.phase)*0.5+0.5;
        const mg = ctx.createRadialGradient(mx, my, 0, mx, my, mol.size*pulse*5);
        mg.addColorStop(0, `hsla(${mol.hue},30%,58%,${mol.alpha*pulse*0.65})`);
        mg.addColorStop(1, 'transparent');
        ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mol.size*pulse*5, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(mx, my, mol.size*pulse*1.0, 0, Math.PI*2);
        ctx.fillStyle = `hsla(${mol.hue},30%,${mol.hue===200?'78%':mol.hue===158?'48%':'85%'},${mol.alpha*pulse})`; ctx.fill();
        ctx.strokeStyle = `hsla(${mol.hue===200?158:200},25%,78%,${mol.alpha*pulse*0.5})`; ctx.lineWidth = 0.5; ctx.stroke();
      }

      const nucPulse = Math.sin(t*0.6)*0.25+0.75;
      const nucGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, scale*0.14*nucPulse);
      nucGrad.addColorStop(0, `hsla(158,30%,42%,${0.2*nucPulse})`);
      nucGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = nucGrad; ctx.beginPath(); ctx.arc(cx, cy, scale*0.14*nucPulse, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI*2);
      ctx.fillStyle = `hsla(40,25%,90%,${0.55+Math.sin(t*0.7)*0.25})`; ctx.fill();

      animId = requestAnimationFrame(draw);
    };
    animId = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(animId); ro.disconnect(); };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />;
}

/* ═══════════════════════════════════════════════
   SCENE 3: ASSET MANAGEMENT — Chart
   ═══════════════════════════════════════════════ */
function SceneAssetManagement() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, animId: number;
    const resize = () => { w = canvas.offsetWidth; h = canvas.offsetHeight; canvas.width = w*2; canvas.height = h*2; };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const dataPoints: { x: number; baseY: number; phase: number; amp: number; vol: number }[] = [];
    for (let i = 0; i <= 18; i++) {
      const progress = i/18;
      const baseY = 0.85-progress*0.75-(progress>0.6?(progress-0.6)*0.3:0);
      dataPoints.push({ x: 0.04+progress*0.92, baseY: Math.max(0.05,baseY), phase: Math.random()*Math.PI*2, amp: 0.015+Math.random()*0.04, vol: 0.3+Math.random()*0.7 });
    }

    const sparkles: { x: number; y: number; size: number; alpha: number; phase: number; speed: number; hue: number; vx: number; vy: number }[] = [];
    for (let i = 0; i < 35; i++) {
      sparkles.push({ x: Math.random(), y: 0.05+Math.random()*0.75, size: 1.5+Math.random()*4.5, alpha: 0.1+Math.random()*0.3, phase: Math.random()*Math.PI*2, speed: 0.006+Math.random()*0.02, hue: i%4===0?200:i%4===1?158:i%4===2?40:170, vx: (Math.random()-0.5)*0.008, vy: -0.003-Math.random()*0.012 });
    }

    const arrows: { x: number; y: number; progress: number; speed: number; size: number; alpha: number; phase: number }[] = [];
    for (let i = 0; i < 8; i++) {
      arrows.push({ x: 0.1+Math.random()*0.8, y: 0.6+Math.random()*0.3, progress: Math.random(), speed: 0.003+Math.random()*0.01, size: 6+Math.random()*10, alpha: 0.12+Math.random()*0.2, phase: Math.random()*Math.PI*2 });
    }

    let t = 0;
    const draw = () => {
      t += 0.022;
      const w2 = canvas.width/2, h2 = canvas.height/2;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const scaleX = Math.min(w2,h2)*0.92, scaleY = Math.min(w2,h2)*0.88;
      const ox = (canvas.width-scaleX)/2, oy = (canvas.height-scaleY)/2;
      const cx = canvas.width/2, cy = canvas.height/2;

      const ag = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(w2,h2)*0.8);
      ag.addColorStop(0, `hsla(40,28%,85%,${0.05+Math.sin(t*0.3)*0.03})`);
      ag.addColorStop(0.5, 'hsla(158,22%,40%,0.03)'); ag.addColorStop(1, 'transparent');
      ctx.fillStyle = ag; ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (let gy = 0; gy <= 6; gy++) {
        const gyPos = 0.05+(gy/6)*0.9;
        ctx.beginPath(); ctx.moveTo(ox, oy+gyPos*scaleY); ctx.lineTo(ox+scaleX, oy+gyPos*scaleY);
        ctx.strokeStyle = `hsla(200,22%,78%,${0.05+Math.sin(t*0.3+gy)*0.03})`;
        ctx.lineWidth = 0.4; ctx.setLineDash([3,7]); ctx.lineDashOffset = -t*10*gyPos; ctx.stroke(); ctx.setLineDash([]);
      }
      for (let gx = 0; gx <= 6; gx++) {
        const gxPos = 0.05+(gx/6)*0.9;
        ctx.beginPath(); ctx.moveTo(ox+gxPos*scaleX, oy); ctx.lineTo(ox+gxPos*scaleX, oy+scaleY);
        ctx.strokeStyle = `hsla(200,22%,78%,${0.04+Math.sin(t*0.25+gx)*0.02})`;
        ctx.lineWidth = 0.4; ctx.setLineDash([3,7]); ctx.lineDashOffset = -t*8*gxPos; ctx.stroke(); ctx.setLineDash([]);
      }

      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox, oy+scaleY);
      ctx.strokeStyle = 'hsla(158,25%,28%,0.25)'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ox, oy+scaleY); ctx.lineTo(ox+scaleX, oy+scaleY); ctx.stroke();

      ctx.beginPath();
      const pts = dataPoints.map(p => ({ x: ox+p.x*scaleX, y: oy+(p.baseY+Math.sin(t*0.9+p.phase)*p.amp+Math.sin(t*0.5+p.x*5)*0.015)*scaleY }));
      ctx.moveTo(ox, oy+scaleY);
      for (const pt of pts) ctx.lineTo(pt.x, pt.y);
      ctx.lineTo(ox+0.96*scaleX, oy+scaleY); ctx.closePath();
      const areaGrad = ctx.createLinearGradient(0, oy+scaleY*0.1, 0, oy+scaleY);
      areaGrad.addColorStop(0, 'hsla(158,28%,42%,0.12)'); areaGrad.addColorStop(0.4, 'hsla(200,28%,78%,0.08)');
      areaGrad.addColorStop(0.8, 'hsla(158,25%,35%,0.04)'); areaGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = areaGrad; ctx.fill();

      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        if (i===0) ctx.moveTo(pts[i].x, pts[i].y);
        else { const cpx = (pts[i-1].x+pts[i].x)/2; ctx.quadraticCurveTo(cpx, (pts[i-1].y+pts[i].y)/2, pts[i].x, pts[i].y); }
      }
      const lineGrad = ctx.createLinearGradient(ox, oy+scaleY, ox+scaleX, oy);
      lineGrad.addColorStop(0, 'hsla(200,28%,78%,0.2)'); lineGrad.addColorStop(0.3, 'hsla(158,30%,42%,0.45)');
      lineGrad.addColorStop(0.7, 'hsla(40,28%,85%,0.4)'); lineGrad.addColorStop(1, 'hsla(40,28%,88%,0.25)');
      ctx.strokeStyle = lineGrad; ctx.lineWidth = 3.5;
      ctx.shadowColor = 'hsla(158,30%,35%,0.3)'; ctx.shadowBlur = 14; ctx.stroke(); ctx.shadowBlur = 0;

      for (let i = 0; i < pts.length; i++) {
        const pulse = Math.sin(t*1.0+i*0.35)*0.5+0.5, r = 4.5+pulse*3.5;
        const ng = ctx.createRadialGradient(pts[i].x, pts[i].y, 0, pts[i].x, pts[i].y, r*4);
        ng.addColorStop(0, `hsla(158,30%,48%,${0.22+pulse*0.18})`); ng.addColorStop(1, 'transparent');
        ctx.fillStyle = ng; ctx.beginPath(); ctx.arc(pts[i].x, pts[i].y, r*4, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(pts[i].x, pts[i].y, r*0.9, 0, Math.PI*2);
        ctx.fillStyle = `hsla(${pulse>0.8?40:200},28%,${pulse>0.8?'88%':'75%'},${0.45+pulse*0.25})`; ctx.fill();
        ctx.strokeStyle = 'hsla(158,25%,35%,0.22)'; ctx.lineWidth = 0.6; ctx.stroke();
      }

      const endX = pts[pts.length-1].x, endY = pts[pts.length-1].y;
      const endPulse = Math.sin(t*1.1)*0.4+0.6;
      for (let er = 0; er < 3; er++) {
        const erR = (9+er*7+endPulse*5)*(1-er*0.15);
        ctx.beginPath(); ctx.arc(endX, endY, erR, 0, Math.PI*2);
        ctx.strokeStyle = `hsla(40,28%,85%,${0.12-er*0.04})`; ctx.lineWidth = 1;
        ctx.setLineDash([3,5-er]); ctx.lineDashOffset = -t*30*(er+1); ctx.stroke(); ctx.setLineDash([]);
      }
      ctx.beginPath(); ctx.arc(endX, endY, 8+endPulse*3, 0, Math.PI*2);
      ctx.fillStyle = `hsla(40,28%,88%,${0.2+endPulse*0.12})`; ctx.fill();
      ctx.strokeStyle = `hsla(40,28%,80%,${0.22+endPulse*0.1})`; ctx.lineWidth = 1.4; ctx.stroke();

      const arrowSize = 14+Math.sin(t*0.7)*4;
      ctx.fillStyle = `hsla(40,28%,88%,${0.28+endPulse*0.15})`;
      ctx.beginPath(); ctx.moveTo(endX, endY-arrowSize*1.2);
      ctx.lineTo(endX-arrowSize*0.6, endY-arrowSize*0.2); ctx.lineTo(endX-arrowSize*0.2, endY-arrowSize*0.2);
      ctx.lineTo(endX-arrowSize*0.2, endY+arrowSize*0.2); ctx.lineTo(endX+arrowSize*0.2, endY+arrowSize*0.2);
      ctx.lineTo(endX+arrowSize*0.2, endY-arrowSize*0.2); ctx.lineTo(endX+arrowSize*0.6, endY-arrowSize*0.2);
      ctx.closePath(); ctx.fill();

      for (const arr of arrows) {
        arr.progress += arr.speed; if (arr.progress>1) arr.progress = 0;
        const ay = oy+((1-arr.progress)*0.8+0.1)*scaleY;
        const ax = ox+(arr.x+Math.sin(t*0.6+arr.phase)*0.04)*scaleX;
        const pulse = Math.sin(t*0.8+arr.phase)*0.5+0.5;
        const arrowAlpha = arr.alpha*(1-Math.abs(arr.progress-0.5)*1.8);
        if (arrowAlpha>0.01) {
          const ag2 = ctx.createRadialGradient(ax, ay, 0, ax, ay, arr.size*3);
          ag2.addColorStop(0, `hsla(158,28%,50%,${arrowAlpha*pulse*0.5})`); ag2.addColorStop(1, 'transparent');
          ctx.fillStyle = ag2; ctx.beginPath(); ctx.arc(ax, ay, arr.size*3, 0, Math.PI*2); ctx.fill();
          ctx.fillStyle = `hsla(40,28%,88%,${arrowAlpha})`;
          ctx.beginPath(); ctx.moveTo(ax, ay-5); ctx.lineTo(ax-3, ay); ctx.lineTo(ax+3, ay); ctx.closePath(); ctx.fill();
        }
      }

      for (const s of sparkles) {
        s.x += s.vx; s.y += s.vy;
        if (s.x<0) s.x=1; if (s.x>1) s.x=0; if (s.y<0.02) s.y=0.8; if (s.y>0.9) s.y=0.05;
        const sx = ox+s.x*scaleX, sy = oy+(s.y+Math.sin(t*0.7+s.phase)*0.04)*scaleY;
        const pulse = Math.sin(t*0.9+s.phase)*0.5+0.5;
        const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, s.size*4.5);
        sg.addColorStop(0, `hsla(${s.hue},30%,65%,${s.alpha*pulse*0.55})`); sg.addColorStop(1, 'transparent');
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, s.size*4.5, 0, Math.PI*2); ctx.fill();
        ctx.shadowColor = s.hue===40?'hsla(40,28%,85%,0.5)':'hsla(158,28%,48%,0.4)'; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(sx, sy, s.size*0.8, 0, Math.PI*2);
        ctx.fillStyle = `hsla(${s.hue},28%,${s.hue===200?'82%':s.hue===158?'50%':'88%'},${s.alpha*pulse})`; ctx.fill();
        ctx.shadowBlur = 0;
      }

      const kpiY = oy-scaleY*0.06;
      for (let k = 0; k < 3; k++) {
        const kx = ox+scaleX*(0.2+k*0.3), pulse = Math.sin(t*0.5+k)*0.4+0.6;
        ctx.beginPath(); ctx.arc(kx, kpiY, 3+pulse*2, 0, Math.PI*2);
        ctx.fillStyle = `hsla(158,28%,40%,${0.15+pulse*0.1})`; ctx.fill();
        const kpiGlow = ctx.createRadialGradient(kx, kpiY, 0, kx, kpiY, 15);
        kpiGlow.addColorStop(0, `hsla(158,28%,42%,${0.12+pulse*0.08})`); kpiGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = kpiGlow; ctx.beginPath(); ctx.arc(kx, kpiY, 15, 0, Math.PI*2); ctx.fill();
      }

      animId = requestAnimationFrame(draw);
    };
    animId = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(animId); ro.disconnect(); };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />;
}

/* ═══════════════════════════════════════════════
   SCENE DISPATCHER
   ═══════════════════════════════════════════════ */
function SectorScene({ index }: { index: number }) {
  switch (index) {
    case 0: return <SceneRealEstate />;
    case 1: return <SceneAI />;
    case 2: return <SceneLifeScience />;
    case 3: return <SceneAssetManagement />;
    default: return <SceneRealEstate />;
  }
}

/* ═══════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════ */
function renderDescription(text: string) {
  return text.split('\n\n').map((para, i) => (
    <p key={i} className="text-brand-black/70 leading-relaxed text-sm mb-4 last:mb-0">{para}</p>
  ));
}

function renderBullets(text: string) {
  return text.split('\n').map((item, i) => (
    <li key={i} className="text-sm text-brand-black/60 leading-relaxed flex items-start gap-2">
      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-brand-blue/40 flex-shrink-0" />
      <span>{item}</span>
    </li>
  ));
}

/* ═══════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════ */
export default function Sectors() {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <>
      <PageMeta path="/sectors" />

      <section className="relative bg-brand-green pt-28 lg:pt-36 pb-20 lg:pb-28 overflow-hidden min-h-[75vh] flex items-center">
        <div className="absolute inset-0 pointer-events-none">
          <SectorsConstellation3D />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center w-full">
          <ScrollReveal>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
              Our Sectors
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-white/70 max-w-4xl mx-auto leading-relaxed">
              We invest across four core sectors where long-term trends, local expertise and strategic capital create sustainable value.
            </p>
          </ScrollReveal>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-brand-beige text-brand-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-20 lg:space-y-28">
          {sectors.map((sector: Sector, i: number) => (
            <ScrollReveal key={sector.title} delay={i * 80}>
              <div
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                className="group relative"
              >
                <div
                  className={`grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12 p-6 lg:p-10 rounded-2xl transition-all duration-700 ${
                    hovered === i
                      ? 'bg-white shadow-2xl shadow-brand-blue/10'
                      : 'bg-white/30 shadow-sm'
                  }`}
                >
                  <div className={`lg:col-span-2 ${i % 2 === 1 ? 'lg:order-2' : ''}`}>
                    <div
                      className={`aspect-square rounded-xl overflow-hidden transition-all duration-500 ${
                        hovered === i ? 'shadow-xl shadow-brand-blue/15 scale-[1.03]' : 'shadow-md'
                      }`}
                      style={{
                        background: hovered === i
                          ? 'linear-gradient(135deg, rgba(184,200,216,0.18), rgba(22,42,34,0.04))'
                          : 'linear-gradient(135deg, rgba(184,200,216,0.08), rgba(22,42,34,0.02))',
                        border: hovered === i ? '1px solid rgba(184,200,216,0.25)' : '1px solid rgba(22,42,34,0.06)',
                      }}
                    >
                      <div className="relative w-full h-full p-4">
                        <SectorScene index={i} />
                      </div>
                    </div>
                  </div>
                  <div className={`lg:col-span-3 ${i % 2 === 1 ? 'lg:order-1' : ''}`}>
                    <h2 className="font-heading text-2xl lg:text-3xl font-bold text-brand-green mb-4">
                      {sector.title}
                    </h2>
                    <div className="space-y-0">
                      {renderDescription(sector.description)}
                    </div>
                    <div className="mt-6 p-5 rounded-xl"
                      style={{ backgroundColor: 'rgba(184, 200, 216, 0.1)', border: '1px solid rgba(184, 200, 216, 0.25)' }}
                    >
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em] mb-3" style={{ color: '#162A22' }}>
                        Where We Invest
                      </p>
                      <ul className="space-y-1.5">
                        {renderBullets(sector.whereWeInvest)}
                      </ul>
                    </div>
                    <div className="mt-4 p-5 rounded-xl"
                      style={{ backgroundColor: 'rgba(22, 42, 34, 0.04)', border: '1px solid rgba(22, 42, 34, 0.1)' }}
                    >
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em] mb-2 text-brand-green">
                        Our Approach
                      </p>
                      <p className="text-sm text-brand-black/60 leading-relaxed">
                        {sector.ourApproach}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
      </section>
    </>
  );
}