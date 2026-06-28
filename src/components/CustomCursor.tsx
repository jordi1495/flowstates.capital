import { useEffect, useRef, useState, useCallback } from 'react';

// ═══════════════════════════════════════════════════════════════
// Elegant 4‑pointed star cursor — light blue sparkle with trail
// ═══════════════════════════════════════════════════════════════

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
}

const STAR_COLOR = '160, 215, 255';   // light blue
const STAR_GLOW = '140, 205, 250';

export default function CustomCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starContainerRef = useRef<HTMLDivElement>(null);
  const starRef = useRef<HTMLDivElement>(null);
  const particles = useRef<Particle[]>([]);
  const mouse = useRef({ x: -200, y: -200 });
  const prevMouse = useRef({ x: -200, y: -200 });
  const raf = useRef(0);
  const [visible, setVisible] = useState(false);
  const clicking = useRef(false);

  // ── draw a tiny 4‑pointed star on the canvas ──────────────
  const drawStar = useCallback(
    (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);

      // soft glow disc
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 1.6);
      glow.addColorStop(0, `rgba(${STAR_GLOW}, ${alpha * 0.6})`);
      glow.addColorStop(0.5, `rgba(${STAR_GLOW}, ${alpha * 0.15})`);
      glow.addColorStop(1, `rgba(${STAR_GLOW}, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, size * 1.6, 0, Math.PI * 2);
      ctx.fill();

      // horizontal arm
      ctx.fillStyle = `rgba(${STAR_COLOR}, ${alpha})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, size, size * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();

      // vertical arm
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.22, size, 0, 0, Math.PI * 2);
      ctx.fill();

      // centre dot
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.15, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    },
    []
  );

  // ── canvas trail + DOM star loop ──────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    const starEl = starRef.current;
    const containerEl = starContainerRef.current;
    if (!canvas || !starEl || !containerEl) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const onResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    onResize();
    window.addEventListener('resize', onResize);

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const { x, y } = mouse.current;
      const px = prevMouse.current.x;
      const py = prevMouse.current.y;

      // ── update DOM star position ──
      containerEl.style.opacity = visible ? '1' : '0';
      const c = clicking.current;
      starEl.style.width = c ? '38px' : '22px';
      starEl.style.height = c ? '38px' : '22px';
      starEl.style.transform = `translate(${x}px, ${y}px)`;

      // update glow & arms on click state
      const glowEl = starEl.children[0] as HTMLElement;
      const hArm = starEl.children[1] as HTMLElement;
      const vArm = starEl.children[2] as HTMLElement;
      const dot = starEl.children[3] as HTMLElement;
      if (glowEl) {
        glowEl.style.background = c
          ? `radial-gradient(circle, rgba(${STAR_GLOW}, 0.45) 0%, transparent 70%)`
          : `radial-gradient(circle, rgba(${STAR_GLOW}, 0.25) 0%, transparent 70%)`;
        glowEl.style.boxShadow = c
          ? `0 0 28px 10px rgba(${STAR_GLOW}, 0.5), 0 0 50px 18px rgba(${STAR_GLOW}, 0.2)`
          : `0 0 16px 5px rgba(${STAR_GLOW}, 0.3), 0 0 30px 10px rgba(${STAR_GLOW}, 0.1)`;
      }
      if (dot) {
        dot.style.width = c ? '22%' : '18%';
        dot.style.height = c ? '22%' : '18%';
      }

      // ── spawn trail particles ──
      if (visible) {
        const dx = x - px;
        const dy = y - py;
        const speed = Math.sqrt(dx * dx + dy * dy);
        const spawnCount = Math.min(Math.floor(speed * 0.35), 8);

        for (let i = 0; i < spawnCount; i++) {
          const t = i / Math.max(spawnCount, 1);
          particles.current.push({
            x: px + dx * t,
            y: py + dy * t,
            vx: (Math.random() - 0.5) * 1.2,
            vy: (Math.random() - 0.5) * 1.2 - 0.4,
            size: 3 + Math.random() * 5,
            life: 0.55 + Math.random() * 0.45,
            maxLife: 0.55 + Math.random() * 0.45,
          });
        }

        // burst particles on click
        if (clicking.current) {
          for (let i = 0; i < 6; i++) {
            const angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.6;
            const dist = 2 + Math.random() * 4;
            particles.current.push({
              x,
              y,
              vx: Math.cos(angle) * dist,
              vy: Math.sin(angle) * dist,
              size: 2 + Math.random() * 4,
              life: 0.7,
              maxLife: 0.7,
            });
          }
        }
      }

      // ── update & draw particles ──
      particles.current = particles.current.filter((p) => {
        p.life -= 0.018;
        if (p.life <= 0) return false;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.98;
        p.vy *= 0.98;
        const alpha = (p.life / p.maxLife) * 0.7;
        drawStar(ctx, p.x, p.y, p.size * (p.life / p.maxLife), alpha);
        return true;
      });

      prevMouse.current = { x, y };
      raf.current = requestAnimationFrame(loop);
    };

    raf.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf.current);
      window.removeEventListener('resize', onResize);
    };
  }, [visible, drawStar]);

  // ── mouse tracking ─────────────────────────────────────────
  useEffect(() => {
    const isTouch =
      'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouch) return;

    const onMove = (e: MouseEvent) => {
      mouse.current = { x: e.clientX, y: e.clientY };
      if (!visible) setVisible(true);
    };
    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);
    const onDown = () => { clicking.current = true; };
    const onUp = () => { clicking.current = false; };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('mouseup', onUp);
    return () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('mouseup', onUp);
    };
  }, [visible]);

  // ── render ─────────────────────────────────────────────────
  return (
    <>
      {/* hide native cursor on fine-pointer devices */}
      <style>{`
        @media (pointer: fine) {
          html, body, * { cursor: none !important; }
        }
      `}</style>

      {/* trail canvas */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none"
        style={{ zIndex: 9998 }}
      />

      {/* 4‑pointed star cursor (DOM) — positioned imperatively via ref */}
      <div
        ref={starContainerRef}
        className="fixed top-0 left-0 pointer-events-none flex items-center justify-center"
        style={{
          zIndex: 9999,
          width: 0,
          height: 0,
          opacity: 0,
        }}
      >
        <div
          ref={starRef}
          className="relative flex items-center justify-center"
          style={{
            width: '22px',
            height: '22px',
          }}
        >
          {/* glow aura */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: `radial-gradient(circle, rgba(${STAR_GLOW}, 0.25) 0%, transparent 70%)`,
              boxShadow: `0 0 16px 5px rgba(${STAR_GLOW}, 0.3), 0 0 30px 10px rgba(${STAR_GLOW}, 0.1)`,
            }}
          />

          {/* horizontal arm */}
          <span
            className="absolute rounded-full"
            style={{
              width: '100%',
              height: '16%',
              background: `linear-gradient(90deg, transparent 0%, rgba(${STAR_COLOR}, 0.95) 30%, rgba(${STAR_COLOR}, 0.95) 70%, transparent 100%)`,
              boxShadow: `0 0 6px 2px rgba(${STAR_GLOW}, 0.7)`,
            }}
          />

          {/* vertical arm */}
          <span
            className="absolute rounded-full"
            style={{
              width: '16%',
              height: '100%',
              background: `linear-gradient(0deg, transparent 0%, rgba(${STAR_COLOR}, 0.95) 30%, rgba(${STAR_COLOR}, 0.95) 70%, transparent 100%)`,
              boxShadow: `0 0 6px 2px rgba(${STAR_GLOW}, 0.7)`,
            }}
          />

          {/* brilliant centre dot */}
          <span
            className="absolute rounded-full"
            style={{
              width: '18%',
              height: '18%',
              backgroundColor: '#ffffff',
              boxShadow: `0 0 8px 3px rgba(255,255,255, 0.9), 0 0 18px 6px rgba(${STAR_GLOW}, 0.6)`,
            }}
          />
        </div>
      </div>
    </>
  );
}