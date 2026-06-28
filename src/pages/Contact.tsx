import { useState, useRef, useCallback, useEffect } from 'react';
import PageMeta from '../components/PageMeta';
import SectionWrapper from '../components/SectionWrapper';
import ScrollReveal from '../components/ScrollReveal';
import ContactSignalScene3D from '../components/ContactSignalScene3D';
import { offices, siteMetadata } from '../data/siteContent';

// ── Inline SVG Icons ──
function SendIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  );
}
function CheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
function MapPinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}
function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}
function MailIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  );
}
function SignalIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 2L11 13" /><path d="M22 2l-7 20-4-9-9-4 20-7z" />
    </svg>
  );
}

interface FormData {
  name: string;
  email: string;
  company: string;
  phone: string;
  message: string;
  location: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

/* ══════════════════════════════════════
   CANVAS — interactieve wereldbol-achtige animatie
   voor de Global Presence box
   ══════════════════════════════════════ */
function GlobalPresenceCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0;
    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      w = parent.offsetWidth;
      h = parent.offsetHeight;
      canvas.width = w * 2;
      canvas.height = h * 2;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement!);

    // Deeltjes die over de globe dansen
    const count = 35;
    const particles: {
      x: number; y: number; vx: number; vy: number;
      size: number; alpha: number; phase: number; speed: number;
    }[] = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.2,
        vy: (Math.random() - 0.5) * 0.2,
        size: 1 + Math.random() * 2.5,
        alpha: 0.05 + Math.random() * 0.1,
        phase: Math.random() * Math.PI * 2,
        speed: 0.2 + Math.random() * 0.4,
      });
    }

    // Gepulseerde ringen
    let t = 0;
    let animId: number;

    const draw = () => {
      t += 0.018;
      const w2 = canvas.width / 2;
      const h2 = canvas.height / 2;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Grote glow
      const glow = ctx.createRadialGradient(w2, h2, 0, w2, h2, w2 * 0.7);
      glow.addColorStop(0, 'rgba(184,200,216,0.04)');
      glow.addColorStop(0.5, 'rgba(184,200,216,0.015)');
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Pulse ringen
      for (let i = 0; i < 3; i++) {
        const radius = w2 * (0.25 + i * 0.18) + Math.sin(t * 0.3 + i * 1.2) * 15;
        const alpha = 0.03 + (Math.sin(t * 0.2 + i * 2) * 0.5 + 0.5) * 0.02;
        ctx.beginPath();
        ctx.arc(w2 + Math.sin(t * 0.08 + i * 2) * 20, h2 + Math.cos(t * 0.06 + i * 2.3) * 15, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(184,200,216,${alpha})`;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 8]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Kleine orbitting dots (als "signalen")
      const dotCount = 5;
      for (let i = 0; i < dotCount; i++) {
        const angle = t * (0.3 + i * 0.05) + (i / dotCount) * Math.PI * 2;
        const dist = w2 * (0.2 + Math.sin(t * 0.1 + i) * 0.05 + 0.25);
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist * 0.6;
        const px = w2 + dx;
        const py = h2 + dy;
        const pulse = Math.sin(t * 0.8 + i) * 0.3 + 0.7;

        ctx.beginPath();
        ctx.arc(px, py, 1.5 * pulse, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(184,200,216,${0.1 * pulse})`;
        ctx.fill();

        // Mini glow
        ctx.beginPath();
        ctx.arc(px, py, 4 * pulse, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(184,200,216,${0.02 * pulse})`;
        ctx.fill();
      }

      // Vrije deeltjes
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10;
        if (p.y > h + 10) p.y = -10;

        const pulse = Math.sin(t * p.speed + p.phase) * 0.4 + 0.6;
        const alpha = p.alpha * pulse;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(232,225,214,${alpha})`;
        ctx.fill();
      }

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

/* ══════════════════════════════════════
   CANVAS — formulier achtergrond met vloeiende lijnen
   ══════════════════════════════════════ */
function FormBgCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0;
    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      w = parent.offsetWidth;
      h = parent.offsetHeight;
      canvas.width = w * 2;
      canvas.height = h * 2;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement!);

    let t = 0;
    let animId: number;

    const draw = () => {
      t += 0.006;
      const w2 = canvas.width / 2;
      const h2 = canvas.height / 2;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Vloeiende sine waves
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        const baseY = h2 * (0.4 + i * 0.3);
        for (let x = 0; x <= w; x += 3) {
          const y = baseY + Math.sin(x * 0.015 + t + i * 1.5) * 15 + Math.sin(x * 0.03 + t * 0.7 + i * 3) * 8;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(184,200,216,${0.025 + i * 0.015})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Eén grotere, langzamere golf
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const y = h2 * 0.5 + Math.sin(x * 0.008 + t * 0.4) * 25 + Math.cos(x * 0.02 + t * 0.25) * 12;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(22,42,34,0.03)';
      ctx.lineWidth = 1;
      ctx.stroke();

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

/* ══════════════════════════════════════
   CONTACT PAGE
   ══════════════════════════════════════ */
export default function Contact() {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    company: '',
    phone: '',
    message: '',
    location: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const formCardRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [hoveredOffice, setHoveredOffice] = useState<number | null>(null);
  // ── Success particle celebration ──
  const [successParticles, setSuccessParticles] = useState<{ id: number; x: number; y: number; delay: number }[]>([]);

  const handleFormMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = formCardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setMousePos({
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    });
  }, []);

  const validate = (): boolean => {
    const errs: FormErrors = {};
    if (!formData.name.trim()) errs.name = 'Name is required';
    if (!formData.email.trim()) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      errs.email = 'Please enter a valid email';
    if (!formData.message.trim()) errs.message = 'Message is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setStatus('submitting');
    try {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      // Generate celebration particles
      const particles = [];
      for (let i = 0; i < 8; i++) {
        particles.push({
          id: i,
          x: 40 + Math.random() * 20,
          y: 40 + Math.random() * 20,
          delay: i * 80,
        });
      }
      setSuccessParticles(particles);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const resetForm = () => {
    setStatus('idle');
    setFormData({ name: '', email: '', company: '', phone: '', message: '', location: '' });
    setSelectedLocation(null);
    setSuccessParticles([]);
  };

  const msgCharCount = formData.message.length;

  return (
    <>
      <PageMeta path="/contact" />

      {/* ════════════════════════════════════════════
          HERO — Signal Transmission Grid (3D Canvas)
          ════════════════════════════════════════════ */}
      <section className="relative bg-brand-green pt-28 lg:pt-36 pb-20 lg:pb-28 overflow-hidden min-h-[65vh] lg:min-h-[70vh] flex items-center">
        <ContactSignalScene3D />
        <div className="absolute inset-0 bg-gradient-to-b from-brand-green/30 via-transparent to-brand-green/40 pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center w-full">
          <ScrollReveal>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight drop-shadow-lg">
              Start a Conversation
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-white/70 max-w-3xl mx-auto leading-relaxed">
              Every great partnership begins with a single signal. Send yours —
              and let the flow begin.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          SPLIT LAYOUT: Global Presence + Form
          ════════════════════════════════════════════ */}
      <SectionWrapper>
        <div className="max-w-6xl mx-auto">
          <ScrollReveal>
            <p className="text-brand-blue/70 text-sm font-bold uppercase tracking-[0.2em] text-center mb-2">
              — Send a Signal —
            </p>
            <h2 className="font-heading text-3xl lg:text-4xl font-bold text-brand-green text-center mb-10">
              Where should your message flow?
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-10">
            {/* ─── GLOBAL PRESENCE — met live signal dots ═══ */}
            <ScrollReveal className="lg:col-span-2" delay={100}>
              <div
                className="relative h-full rounded-3xl overflow-hidden shadow-xl transition-all duration-500 hover:shadow-2xl hover:-translate-y-1"
                style={{
                  background: 'linear-gradient(160deg, #162A22 0%, #1e382c 50%, #162A22 100%)',
                  border: '1px solid rgba(184,200,216,0.12)',
                }}
              >
                {/* Canvas animatie achtergrond */}
                <GlobalPresenceCanvas />

                {/* Subtiel marble patroon */}
                <div
                  className="pointer-events-none absolute inset-0 opacity-[0.03] mix-blend-overlay"
                  style={{
                    backgroundImage:
                      'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23B8C8D8\' fill-opacity=\'0.4\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
                  }}
                />

                <div className="relative p-6 lg:p-8 flex flex-col h-full z-10">
                  {/* Header */}
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur-sm">
                      <GlobeIcon className="w-5 h-5 text-brand-beige" />
                    </div>
                    <div>
                      <h3 className="font-heading text-lg font-bold text-white">
                        Our Global Presence
                      </h3>
                      <p className="text-xs text-white/40">
                        {offices.length} offices across 3 continents
                      </p>
                    </div>
                  </div>

                  {/* Office lijst — interactief met hover + live signal dots */}
                  <div className="flex-1 space-y-3">
                    {offices.map((office, i) => (
                      <div
                        key={office.country}
                        onMouseEnter={() => setHoveredOffice(i)}
                        onMouseLeave={() => setHoveredOffice(null)}
                        className="group relative rounded-2xl p-4 transition-all duration-300 cursor-default"
                        style={{
                          background: hoveredOffice === i
                            ? 'rgba(184,200,216,0.08)'
                            : 'rgba(255,255,255,0.04)',
                          border: hoveredOffice === i
                            ? '1px solid rgba(184,200,216,0.2)'
                            : '1px solid rgba(184,200,216,0.06)',
                          transform: hoveredOffice === i ? 'translateX(4px)' : 'translateX(0)',
                        }}
                      >
                        <div className="flex items-start gap-3">
                          {/* Live signal dot */}
                          <div className="relative w-8 h-8 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <div
                              className="absolute inset-0 rounded-full animate-ping opacity-20"
                              style={{
                                backgroundColor:
                                  hoveredOffice === i ? '#B8C8D8' : i === 0 ? '#B8C8D8' : '#ffffff',
                                animationDuration: `${2 + i * 0.3}s`,
                              }}
                            />
                            <div
                              className="w-full h-full rounded-full flex items-center justify-center transition-all duration-300"
                              style={{
                                background:
                                  hoveredOffice === i
                                    ? 'rgba(184,200,216,0.3)'
                                    : i === 0
                                      ? 'rgba(184,200,216,0.2)'
                                      : 'rgba(255,255,255,0.06)',
                              }}
                            >
                              <MapPinIcon
                                className={`w-3.5 h-3.5 transition-all duration-300 ${
                                  hoveredOffice === i ? 'text-white scale-110' : i === 0 ? 'text-brand-beige' : 'text-white/40'
                                }`}
                              />
                            </div>
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <h4 className={`text-sm font-semibold truncate transition-colors duration-300 ${
                                hoveredOffice === i ? 'text-white' : 'text-white/80'
                              }`}>
                                {office.city}
                              </h4>
                              <span className="text-[10px] text-white/30">
                                {office.country}
                              </span>
                            </div>
                            <p className="text-[11px] text-white/40 mt-0.5">
                              {office.role}
                            </p>
                          </div>

                          {/* HQ badge */}
                          {i === 0 && (
                            <span
                              className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full flex-shrink-0"
                              style={{
                                color: '#162A22',
                                background: 'rgba(184,200,216,0.25)',
                              }}
                            >
                              HQ
                            </span>
                          )}
                        </div>

                        {/* Verbindingslijn met animatie */}
                        {i < offices.length - 1 && (
                          <div
                            className="absolute left-[1.35rem] top-[3.5rem] w-px"
                            style={{
                              height: `calc(100% + 0.75rem)`,
                              background:
                                'linear-gradient(180deg, rgba(184,200,216,0.15) 0%, rgba(184,200,216,0.04) 100%)',
                            }}
                          />
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Contact info footer */}
                  <div className="mt-6 pt-4" style={{ borderTop: '1px solid rgba(184,200,216,0.08)' }}>
                    <div className="flex items-center gap-3 text-xs text-white/50">
                      <div className="flex items-center gap-1.5">
                        <MailIcon className="w-3 h-3" />
                        <span>{siteMetadata.email}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* ─── FORM — met karakter counter + enhanced submit ═══ */}
            <ScrollReveal className="lg:col-span-3" delay={200}>
              <div
                ref={formCardRef}
                onMouseMove={handleFormMouseMove}
                className="relative overflow-hidden rounded-3xl shadow-xl border transition-all duration-500 hover:shadow-2xl hover:-translate-y-0.5"
                style={{ backgroundColor: 'rgba(255,255,255,0.85)', borderColor: 'rgba(184,200,216,0.25)', backdropFilter: 'blur(12px)' }}
              >
                {/* Canvas achtergrond met vloeiende golven */}
                <FormBgCanvas />

                {/* Floating orb volgt muis */}
                <div
                  className="absolute w-56 h-56 rounded-full blur-3xl pointer-events-none transition-all duration-1000 ease-out"
                  style={{
                    background: 'radial-gradient(circle, rgba(184,200,216,0.1), transparent)',
                    left: `${mousePos.x * 100}%`,
                    top: `${mousePos.y * 100}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                />

                <div className="relative p-8 lg:p-10 z-10">
                  {status === 'success' ? (
                    <div className="text-center py-8">
                      {/* Celebration particles */}
                      <div className="relative w-20 h-20 mx-auto mb-4">
                        {successParticles.map((p) => (
                          <span
                            key={p.id}
                            className="absolute w-2 h-2 rounded-full"
                            style={{
                              backgroundColor: ['#162A22', '#B8C8D8', '#162A22', '#B8C8D8'][p.id % 4],
                              left: `${p.x}%`,
                              top: `${p.y}%`,
                              animation: `ping ${1 + p.id * 0.1}s ease-out ${p.delay}ms both`,
                              opacity: 0,
                            }}
                          />
                        ))}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-16 h-16 rounded-full flex items-center justify-center scale-100 animate-bounce"
                            style={{ backgroundColor: 'rgba(22,42,34,0.08)', animationDuration: '1.5s' }}
                          >
                            <CheckIcon className="w-8 h-8 text-brand-green" />
                          </div>
                        </div>
                      </div>
                      <h3 className="font-heading text-2xl font-bold mb-2 text-brand-green">
                        Message Sent
                      </h3>
                      <p className="text-brand-black/60 max-w-sm mx-auto mb-6">
                        Thank you for reaching out. We'll respond shortly —
                        the right conversation is worth the wait.
                      </p>
                      <button
                        type="button"
                        onClick={resetForm}
                        className="text-xs font-medium transition-colors duration-200 cursor-pointer hover:underline"
                        style={{ color: '#162A22' }}
                      >
                        Send another message
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-5">
                      {/* Locatie selector */}
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-[0.15em] mb-3 text-brand-green">
                          Direct to
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {offices.map((office) => (
                            <button
                              key={office.country}
                              type="button"
                              onClick={() => {
                                setSelectedLocation(office.country);
                                setFormData((prev) => ({
                                  ...prev,
                                  location: `${office.country} - ${office.role}`,
                                }));
                              }}
                              className={`group relative px-3 py-2 rounded-xl text-xs font-medium transition-all duration-300 cursor-pointer flex items-center gap-1.5 ${
                                selectedLocation === office.country
                                  ? 'text-white shadow-lg scale-105'
                                  : 'hover:scale-[1.03] hover:shadow-md'
                              }`}
                              style={{
                                backgroundColor:
                                  selectedLocation === office.country ? '#162A22' : 'rgba(22,42,34,0.04)',
                                border:
                                  selectedLocation === office.country
                                    ? '1px solid transparent'
                                    : '1px solid rgba(22,42,34,0.08)',
                                color:
                                  selectedLocation === office.country ? '#fff' : 'rgba(22,42,34,0.6)',
                              }}
                            >
                              <MapPinIcon className={`w-3 h-3 transition-all ${
                                selectedLocation === office.country ? 'opacity-100' : 'opacity-40 group-hover:opacity-70'
                              }`} />
                              {office.country}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Naam + Email */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="relative">
                          <label
                            htmlFor="name"
                            className={`absolute left-4 transition-all duration-200 pointer-events-none z-10 ${
                              focusedField === 'name' || formData.name
                                ? '-top-2.5 text-[10px] bg-white/90 px-1.5 rounded'
                                : 'top-3.5 text-sm'
                            }`}
                            style={{
                              color: focusedField === 'name' || formData.name ? '#162A22' : 'rgba(22,42,34,0.4)',
                            }}
                          >
                            Name <span className="text-brand-blue">*</span>
                          </label>
                          <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onFocus={() => setFocusedField('name')}
                            onBlur={() => setFocusedField(null)}
                            onChange={handleChange}
                            className={`w-full px-4 py-3.5 rounded-xl border bg-white/50 text-sm transition-all duration-200 focus:outline-none ${
                              errors.name
                                ? 'border-red-300'
                                : 'hover:border-brand-blue/40 focus:border-brand-blue/60 focus:ring-2 focus:ring-brand-blue/15'
                            }`}
                            style={{
                              borderColor: errors.name
                                ? undefined
                                : focusedField === 'name'
                                  ? 'rgba(184,200,216,0.6)'
                                  : 'rgba(22,42,34,0.12)',
                              color: '#162A22',
                            }}
                            placeholder=""
                          />
                          {/* Animated validation indicator */}
                          {formData.name && !errors.name && (
                            <span className="absolute right-3 top-3.5 text-green-500 transition-all duration-300">
                              <CheckIcon className="w-4 h-4" />
                            </span>
                          )}
                          {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
                        </div>
                        <div className="relative">
                          <label
                            htmlFor="email"
                            className={`absolute left-4 transition-all duration-200 pointer-events-none z-10 ${
                              focusedField === 'email' || formData.email
                                ? '-top-2.5 text-[10px] bg-white/90 px-1.5 rounded'
                                : 'top-3.5 text-sm'
                            }`}
                            style={{
                              color: focusedField === 'email' || formData.email ? '#162A22' : 'rgba(22,42,34,0.4)',
                            }}
                          >
                            Email <span className="text-brand-blue">*</span>
                          </label>
                          <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onFocus={() => setFocusedField('email')}
                            onBlur={() => setFocusedField(null)}
                            onChange={handleChange}
                            className={`w-full px-4 py-3.5 rounded-xl border bg-white/50 text-sm transition-all duration-200 focus:outline-none ${
                              errors.email
                                ? 'border-red-300'
                                : 'hover:border-brand-blue/40 focus:border-brand-blue/60 focus:ring-2 focus:ring-brand-blue/15'
                            }`}
                            style={{
                              borderColor: errors.email
                                ? undefined
                                : focusedField === 'email'
                                  ? 'rgba(184,200,216,0.6)'
                                  : 'rgba(22,42,34,0.12)',
                              color: '#162A22',
                            }}
                            placeholder=""
                          />
                          {/* Animated validation indicator */}
                          {formData.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email) && !errors.email && (
                            <span className="absolute right-3 top-3.5 text-green-500 transition-all duration-300">
                              <CheckIcon className="w-4 h-4" />
                            </span>
                          )}
                          {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
                        </div>
                      </div>

                      {/* Company + Phone */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="relative">
                          <label
                            htmlFor="company"
                            className={`absolute left-4 transition-all duration-200 pointer-events-none z-10 ${
                              focusedField === 'company' || formData.company
                                ? '-top-2.5 text-[10px] bg-white/90 px-1.5 rounded'
                                : 'top-3.5 text-sm'
                            }`}
                            style={{
                              color: focusedField === 'company' || formData.company ? '#162A22' : 'rgba(22,42,34,0.4)',
                            }}
                          >
                            Company
                          </label>
                          <input
                            type="text"
                            id="company"
                            name="company"
                            value={formData.company}
                            onFocus={() => setFocusedField('company')}
                            onBlur={() => setFocusedField(null)}
                            onChange={handleChange}
                            className="w-full px-4 py-3.5 rounded-xl border bg-white/50 text-sm transition-all duration-200 focus:outline-none hover:border-brand-blue/40 focus:border-brand-blue/60 focus:ring-2 focus:ring-brand-blue/15"
                            style={{
                              borderColor:
                                focusedField === 'company'
                                  ? 'rgba(184,200,216,0.6)'
                                  : 'rgba(22,42,34,0.12)',
                              color: '#162A22',
                            }}
                            placeholder=""
                          />
                        </div>
                        <div className="relative">
                          <label
                            htmlFor="phone"
                            className={`absolute left-4 transition-all duration-200 pointer-events-none z-10 ${
                              focusedField === 'phone' || formData.phone
                                ? '-top-2.5 text-[10px] bg-white/90 px-1.5 rounded'
                                : 'top-3.5 text-sm'
                            }`}
                            style={{
                              color: focusedField === 'phone' || formData.phone ? '#162A22' : 'rgba(22,42,34,0.4)',
                            }}
                          >
                            Phone
                          </label>
                          <input
                            type="tel"
                            id="phone"
                            name="phone"
                            value={formData.phone}
                            onFocus={() => setFocusedField('phone')}
                            onBlur={() => setFocusedField(null)}
                            onChange={handleChange}
                            className="w-full px-4 py-3.5 rounded-xl border bg-white/50 text-sm transition-all duration-200 focus:outline-none hover:border-brand-blue/40 focus:border-brand-blue/60 focus:ring-2 focus:ring-brand-blue/15"
                            style={{
                              borderColor:
                                focusedField === 'phone'
                                  ? 'rgba(184,200,216,0.6)'
                                  : 'rgba(22,42,34,0.12)',
                              color: '#162A22',
                            }}
                            placeholder=""
                          />
                        </div>
                      </div>

                      {/* Message — met karakter counter */}
                      <div className="relative">
                        <label
                          htmlFor="message"
                          className={`absolute left-4 transition-all duration-200 pointer-events-none z-10 ${
                            focusedField === 'message' || formData.message
                              ? '-top-2.5 text-[10px] bg-white/90 px-1.5 rounded'
                              : 'top-3.5 text-sm'
                          }`}
                          style={{
                            color: focusedField === 'message' || formData.message ? '#162A22' : 'rgba(22,42,34,0.4)',
                          }}
                        >
                          Message <span className="text-brand-blue">*</span>
                        </label>
                        <textarea
                          id="message"
                          name="message"
                          rows={3}
                          maxLength={1000}
                          value={formData.message}
                          onFocus={() => setFocusedField('message')}
                          onBlur={() => setFocusedField(null)}
                          onChange={handleChange}
                          className={`w-full px-4 py-3.5 rounded-xl border bg-white/50 text-sm transition-all duration-200 focus:outline-none resize-none ${
                            errors.message
                              ? 'border-red-300'
                              : 'hover:border-brand-blue/40 focus:border-brand-blue/60 focus:ring-2 focus:ring-brand-blue/15'
                          }`}
                          style={{
                            borderColor: errors.message
                              ? undefined
                              : focusedField === 'message'
                                ? 'rgba(184,200,216,0.6)'
                                : 'rgba(22,42,34,0.12)',
                            color: '#162A22',
                          }}
                          placeholder=""
                        />
                        {/* Character counter */}
                        <div className="flex items-center justify-between mt-1.5">
                          <div>
                            {errors.message && <p className="text-red-400 text-xs">{errors.message}</p>}
                          </div>
                          <span
                            className={`text-[10px] transition-colors duration-200 ${
                              msgCharCount > 800
                                ? 'text-amber-500'
                                : msgCharCount > 0
                                  ? 'text-brand-black/40'
                                  : 'text-transparent'
                            }`}
                          >
                            {msgCharCount > 0 ? `${msgCharCount} / 1000` : ''}
                          </span>
                        </div>
                      </div>

                      {/* Submit — met signal strength */}
                      <div className="flex items-center justify-between gap-4 flex-wrap pt-2">
                        <button
                          type="submit"
                          disabled={status === 'submitting'}
                          className="group relative inline-flex items-center gap-2.5 px-8 py-3.5 rounded-xl text-white font-medium text-sm tracking-wide transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer overflow-hidden"
                          style={{ backgroundColor: '#162A22' }}
                        >
                          <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                            style={{
                              background: 'linear-gradient(135deg, rgba(184,200,216,0.15), transparent)',
                            }}
                          />
                          <span className="relative z-10 flex items-center gap-2">
                            {status === 'submitting' ? (
                              <>
                                <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                                Sending...
                              </>
                            ) : (
                              <>
                                Send Signal
                                <SendIcon className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                              </>
                            )}
                          </span>
                        </button>
                        <p className="text-xs" style={{ color: 'rgba(22,42,34,0.3)' }}>
                          Or email{' '}
                          <a
                            href={`mailto:${siteMetadata.email}`}
                            className="transition-colors"
                            style={{ color: '#162A22' }}
                            onMouseEnter={(e) => (e.currentTarget.style.color = '#B8C8D8')}
                            onMouseLeave={(e) => (e.currentTarget.style.color = '#162A22')}
                          >
                            {siteMetadata.email}
                          </a>
                        </p>
                      </div>

                      {status === 'error' && (
                        <p className="text-red-400 text-sm">
                          Something went wrong. Please try again or email us directly.
                        </p>
                      )}
                    </form>
                  )}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </SectionWrapper>
    </>
  );
}