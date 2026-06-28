import { useRef, useEffect } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  baseOpacity: number;
  phase: number;
}

interface FlowParticlesProps {
  className?: string;
  particleCount?: number;
  /** Hex color for particles and connections (e.g. "#E8E1D6") */
  color?: string;
  /** How strongly particles follow the mouse (0-0.05 recommended) */
  mouseInfluence?: number;
  /** Max distance in px for drawing connection lines */
  connectDistance?: number;
}

/** Convert a hex color (#RRGGBB) to an rgba string with the given alpha. */
function hexToRgba(hex: string, alpha: number): string {
  const hexClean = hex.replace('#', '');
  const r = parseInt(hexClean.slice(0, 2), 16);
  const g = parseInt(hexClean.slice(2, 4), 16);
  const b = parseInt(hexClean.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export default function FlowParticles({
  className = '',
  particleCount = 45,
  color = '#E8E1D6',
  mouseInfluence = 0.02,
  connectDistance = 120,
}: FlowParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -9999, y: -9999 });
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId = 0;
    let w = 0;
    let h = 0;

    /* ---- resize ---- */
    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    /* ---- init particles ---- */
    particlesRef.current = Array.from({ length: particleCount }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      size: 1.5 + Math.random() * 2,
      baseOpacity: 0.25 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
    }));

    /* ---- mouse / touch ---- */
    const onMove = (e: MouseEvent | TouchEvent) => {
      const rect = canvas!.getBoundingClientRect();
      let cx: number, cy: number;
      if ('touches' in e && e.touches.length > 0) {
        cx = e.touches[0].clientX - rect.left;
        cy = e.touches[0].clientY - rect.top;
      } else if ('clientX' in e) {
        cx = e.clientX - rect.left;
        cy = e.clientY - rect.top;
      } else {
        return;
      }
      mouseRef.current = { x: cx, y: cy };
    };

    const onLeave = () => {
      mouseRef.current = { x: -9999, y: -9999 };
    };

    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('touchmove', onMove, { passive: true });
    canvas.addEventListener('mouseleave', onLeave);
    canvas.addEventListener('touchend', onLeave);

    /* ---- draw loop ---- */
    const draw = () => {
      ctx!.clearRect(0, 0, w, h);

      const particles = particlesRef.current;
      const mouse = mouseRef.current;

      /* Update positions */
      for (const p of particles) {
        // Gentle sinusoidal flow
        p.vx += Math.sin(Date.now() * 0.0008 + p.phase) * 0.015;
        p.vy += Math.cos(Date.now() * 0.0008 + p.phase) * 0.015;

        // Mouse attraction
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 220) {
          p.vx += (dx / (dist + 1)) * mouseInfluence;
          p.vy += (dy / (dist + 1)) * mouseInfluence;
        }

        // Damping
        p.vx *= 0.97;
        p.vy *= 0.97;

        // Clamp speed
        const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        if (speed > 1) {
          p.vx = (p.vx / speed) * 1;
          p.vy = (p.vy / speed) * 1;
        }

        p.x += p.vx;
        p.y += p.vy;

        // Wrap
        if (p.x < -25) p.x = w + 25;
        if (p.x > w + 25) p.x = -25;
        if (p.y < -25) p.y = h + 25;
        if (p.y > h + 25) p.y = -25;
      }

      /* Draw connections (first pass, so lines are behind particles) */
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < connectDistance) {
            const alpha = (1 - dist / connectDistance) * 0.12;
            ctx!.beginPath();
            ctx!.moveTo(a.x, a.y);
            ctx!.lineTo(b.x, b.y);
            ctx!.strokeStyle = hexToRgba(color, alpha);
            ctx!.lineWidth = 0.5;
            ctx!.stroke();
          }
        }
      }

      /* Draw particles */
      for (const p of particles) {
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx!.fillStyle = hexToRgba(color, p.baseOpacity);
        ctx!.fill();
      }

      animationId = requestAnimationFrame(draw);
    };

    animationId = requestAnimationFrame(draw);

    /* ---- cleanup ---- */
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('touchmove', onMove);
      canvas.removeEventListener('mouseleave', onLeave);
      canvas.removeEventListener('touchend', onLeave);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [particleCount, color, mouseInfluence, connectDistance]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 pointer-events-none ${className}`}
      aria-hidden="true"
    />
  );
}
