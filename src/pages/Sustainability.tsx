import { useRef, useCallback, useState, useEffect } from 'react';
import PageMeta from '../components/PageMeta';
import SectionWrapper from '../components/SectionWrapper';
import ScrollReveal from '../components/ScrollReveal';
import SustainabilityMandalaScene3D from '../components/SustainabilityMandalaScene3D';
import GovernanceIcon3D from '../components/GovernanceIcon3D';
// ========================================================================
// REACTIVE ESG ICONS — dense, dynamic SVG scenes with heavy motion
// ========================================================================
function ESGLiveIcon({
  index,
  mouseX,
  mouseY,
  time,
}: {
  index: number;
  mouseX: number;
  mouseY: number;
  time: number;
}) {
  const t = time;
  const sinT = Math.sin(t);
  const cosT = Math.cos(t);

  // Environmental — living leaf ecosystem
  if (index === 0) {
    return (
      <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="envCore"><stop offset="0%" stopColor="#162A22" stopOpacity="0.3"/><stop offset="100%" stopColor="#162A22" stopOpacity="0"/></radialGradient>
          <radialGradient id="envLeaf"><stop offset="0%" stopColor="#162A22" stopOpacity="0.4"/><stop offset="100%" stopColor="#B8C8D8" stopOpacity="0.08"/></radialGradient>
        </defs>
        {/* Core glow */}
        <circle cx={50 + mouseX * 8} cy={50 + mouseY * 6} r={24 + sinT * 6} fill="url(#envCore)" opacity={0.25 + sinT * 0.08} />
        {/* Core ring pulse */}
        <circle cx={50 + mouseX * 5} cy={50 + mouseY * 4} r={18 + Math.sin(t * 0.7) * 4} fill="none" stroke="#162A22" strokeWidth="0.7" opacity={0.18 + Math.abs(mouseX) * 0.06} strokeDasharray="3 3" strokeDashoffset={-t * 20} />
        <circle cx={50 + mouseX * 5} cy={50 + mouseY * 4} r={28 + Math.sin(t * 0.5) * 5} fill="none" stroke="#B8C8D8" strokeWidth="0.4" opacity={0.08 + Math.abs(mouseY) * 0.04} strokeDasharray="2 5" strokeDashoffset={-t * 10} />
        {/* Main leaf with breathing scale */}
        <g transform={`translate(${mouseX * 4},${mouseY * 3}) scale(${1 + sinT * 0.04})`} style={{transformOrigin: '50px 50px'}}>
          <path d="M50 8 Q75 25 82 55 Q72 74 50 86 Q28 74 18 55 Q25 25 50 8 Z" fill="url(#envLeaf)" opacity={0.2 + cosT * 0.06} />
          <path d="M50 8 Q75 25 82 55 Q72 74 50 86 Q28 74 18 55 Q25 25 50 8 Z" fill="none" stroke="#162A22" strokeWidth="1" opacity={0.35 + Math.abs(mouseX + mouseY) * 0.1} />
          <path d="M50 8 Q58 25 64 48 Q58 68 50 86" fill="none" stroke="#162A22" strokeWidth="0.7" opacity={0.25 + sinT * 0.04} />
          <path d="M50 8 Q42 25 36 48 Q42 68 50 86" fill="none" stroke="#162A22" strokeWidth="0.5" opacity={0.18 + sinT * 0.04} />
          {/* Leaf veins */}
          {[0.15, 0.35, 0.55, 0.75].map((ratio, vi) => (
            <line key={`vein-${vi}`}
              x1={18 + ratio * 64} y1={25 + ratio * 30}
              x2={82 - ratio * 64} y2={25 + ratio * 30}
              stroke="#162A22" strokeWidth="0.3" opacity={0.08 + sinT * 0.02}
            />
          ))}
        </g>
        {/* Orbiting particles — many, fast */}
        {Array.from({length: 8}).map((_, i) => {
          const a = (i / 8) * Math.PI * 2 + t * 0.8 + i * 0.4;
          const r = 24 + Math.sin(t * 0.6 + i * 0.9) * 7 + Math.abs(mouseX) * 5;
          const x = 50 + Math.cos(a) * r + mouseX * 3;
          const y = 50 + Math.sin(a) * r + mouseY * 3;
          const pulse = Math.sin(t * 0.7 + i * 0.8) * 0.4 + 0.6;
          return (
            <g key={`p-${i}`}>
              <circle cx={x} cy={y} r={2.5 + pulse * 1.5} fill={i % 3 === 0 ? '#B8C8D8' : '#162A22'} opacity={0.3 + pulse * 0.12} />
              <circle cx={x} cy={y} r={5 + pulse * 2} fill="none" stroke="#162A22" strokeWidth="0.3" opacity={0.1 + pulse * 0.06} />
              <circle cx={x - Math.cos(a) * 5} cy={y - Math.sin(a) * 5} r={1} fill="#E8E1D6" opacity={0.2 + pulse * 0.05} />
            </g>
          );
        })}
        {/* Floating ambient dots */}
        {[0,1,2,3,4,5].map(i => (
          <circle key={`ad-${i}`}
            cx={8 + i * 17 + Math.sin(t * 0.4 + i * 1.5) * 4}
            cy={92 + Math.cos(t * 0.35 + i * 1.2) * 3}
            r={1.5 + Math.abs(sinT + i) * 0.4}
            fill="#B8C8D8" opacity={0.15 + sinT * 0.05}
          />
        ))}
      </svg>
    );
  }

  // Social — connected network
  if (index === 1) {
    const nodes = [
      { x: 50 + mouseX * 6, y: 24 + mouseY * 4, r: 9 },
      { x: 24 + mouseX * 4, y: 76 + mouseY * 3, r: 8 },
      { x: 76 + mouseX * 3, y: 76 + mouseY * 3, r: 8 },
    ];
    return (
      <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="socCore"><stop offset="0%" stopColor="#162A22" stopOpacity="0.25"/><stop offset="100%" stopColor="#162A22" stopOpacity="0"/></radialGradient>
        </defs>
        {/* Background glow */}
        <circle cx={50 + mouseX * 5} cy={50 + mouseY * 4} r={30 + sinT * 5} fill="url(#socCore)" opacity={0.2 + sinT * 0.06} />
        {/* Connection lines */}
        {[
          [0,1], [0,2], [1,2]
        ].map(([a,b], li) => {
          const na = nodes[a];
          const nb = nodes[b];
          return (
            <line key={`cl-${li}`}
              x1={na.x} y1={na.y} x2={nb.x} y2={nb.y}
              stroke="#162A22" strokeWidth="0.8"
              opacity={0.3 + Math.sin(t * 0.4 + li) * 0.08}
              strokeDasharray="3 5" strokeDashoffset={-t * 18 + li * 8}
            />
          );
        })}
        {/* Central connecting glow */}
        <circle cx={50 + mouseX * 4} cy={50 + mouseY * 3} r={6 + sinT * 1.5} fill="#E8E1D6" opacity={0.2 + Math.abs(mouseX + mouseY) * 0.06} />
        {/* Node circles */}
        {nodes.map((n, ni) => (
          <g key={`node-${ni}`}>
            <circle cx={n.x} cy={n.y} r={n.r + sinT * 1.2} fill="none" stroke="#162A22" strokeWidth="1.2" opacity={0.35 + Math.abs(mouseY) * 0.08} />
            <circle cx={n.x} cy={n.y} r={n.r * 0.5 + sinT * 0.6} fill="#162A22" opacity={0.25 + Math.abs(mouseX) * 0.07} />
            <circle cx={n.x} cy={n.y} r={n.r * 0.2} fill="#E8E1D6" opacity={0.35 + sinT * 0.06} />
          </g>
        ))}
        {/* Orbiting dots */}
        {Array.from({length: 6}).map((_, i) => {
          const a = (i / 6) * Math.PI * 2 + t * 0.5;
          const r = 32 + Math.sin(t * 0.45 + i) * 6;
          return (
            <circle key={`od-${i}`}
              cx={50 + Math.cos(a) * r + mouseX * 2}
              cy={50 + Math.sin(a) * r + mouseY * 2}
              r={2 + Math.abs(sinT) * 0.8}
              fill="#B8C8D8" opacity={0.2 + sinT * 0.06}
            />
          );
        })}
      </svg>
    );
  }

  // Governance — 3D animated scales (weegschaal)
  if (index === 2) {
    return (
      <GovernanceIcon3D mouseX={mouseX} mouseY={mouseY} time={time} />
    );
  }

  return null;
}

// ========================================================================
// DATA
// ========================================================================

const esgPillars = [
  {
    title: 'Environmental',
    color: '#162A22',
    items: [
      'ESG-integrated investment screening for every opportunity',
      'Active monitoring of portfolio companies\u2019 environmental footprint',
      'Preference for sustainable business models with positive climate impact',
      'Compliance with EU Taxonomy and SFDR disclosure requirements',
    ],
  },
  {
    title: 'Social',
    color: '#B8C8D8',
    items: [
      'Fair labour practices and inclusive workplace cultures',
      'Community engagement in regions where we invest',
      'Long-term partnership approach with founders and management teams',
      'Respect for human rights across our entire value chain',
    ],
  },
  {
    title: 'Governance',
    color: '#E8E1D6',
    items: [
      'Multi-jurisdictional regulatory compliance (EU, CH, KSA, US)',
      'Active board representation in portfolio companies',
      'Transparent reporting to investors and stakeholders',
      'Strong anti-corruption and anti-money laundering policies',
    ],
  },
];

const compliancePillars = [
  {
    title: 'Regulatory Compliance',
    text: 'Full adherence to AFM, CSSF, FINMA, and CMA regulatory frameworks across all operating jurisdictions.',
  },
  {
    title: 'Investor Protection',
    text: 'Segregated accounts, transparent reporting, and alignment of interest through co-investment structures.',
  },
  {
    title: 'Risk Management',
    text: 'Comprehensive risk frameworks covering financial, operational, legal, and reputational risks.',
  },
  {
    title: 'Ethical Standards',
    text: 'Zero tolerance for corruption. All investments screened against international sanctions and AML requirements.',
  },
];

// ========================================================================
// SUSTAINABILITY PAGE
// ========================================================================

export default function Sustainability() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });

  // Continue animatieloop via state zodat de iconen elke frame updaten
  useEffect(() => {
    let running = true;
    let last = performance.now();
    const tick = (now: number) => {
      if (!running) return;
      const dt = (now - last) / 1000;
      last = now;
      setTime(t => t + dt);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return () => { running = false; };
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setMousePos({
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    });
  }, []);

  return (
    <>
      <PageMeta path="/sustainability" />

      {/* ════════════════════════════════════════════
          HERO
          ════════════════════════════════════════════ */}
      <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden bg-[#0A100D]">
        <SustainabilityMandalaScene3D />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A100D]/30 via-transparent to-[#0A100D]/70 pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center w-full py-20">
          <ScrollReveal>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
              Sustainability &amp; Compliance
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-white/70 max-w-4xl mx-auto leading-relaxed">
              Responsible investment is central to our philosophy. We integrate ESG principles
              into every investment decision, ensuring that our pursuit of returns contributes
              positively to society and the environment.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          ESG PILLARS — 3-column interactive cards
          ════════════════════════════════════════════ */}
      <section className="py-16 lg:py-22" style={{ backgroundColor: '#B8C8D8' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            ref={containerRef}
            onMouseMove={handleMouseMove}
            className="relative overflow-hidden rounded-3xl shadow-xl"
            style={{ backgroundColor: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(10px)' }}
          >
            {/* Cursor-following light orbs */}
            <div
              className="absolute w-72 h-72 rounded-full blur-3xl pointer-events-none transition-all duration-700 ease-out"
              style={{
                background: 'radial-gradient(circle, rgba(22,42,34,0.18), transparent)',
                left: `${mousePos.x * 100}%`,
                top: `${mousePos.y * 100}%`,
                transform: 'translate(-50%, -50%)',
              }}
            />
            <div
              className="absolute w-48 h-48 rounded-full blur-3xl pointer-events-none transition-all duration-1000 ease-out"
              style={{
                background: 'radial-gradient(circle, rgba(22,42,34,0.1), transparent)',
                left: `${(1 - mousePos.x) * 100}%`,
                top: `${(1 - mousePos.y) * 100}%`,
                transform: 'translate(-50%, -50%)',
              }}
            />

            <div className="relative p-8 lg:p-14">
              <ScrollReveal>
                <p className="text-xs font-bold uppercase tracking-[0.2em] mb-2" style={{ color: '#162A22' }}>
                  — Our ESG Approach —
                </p>
                <h2 className="font-heading text-3xl lg:text-4xl font-bold mb-10" style={{ color: '#162A22' }}>
                  Responsibility as Advantage
                </h2>
              </ScrollReveal>

              {/* 3-column ESG cards with live animated icons */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                {esgPillars.map((pillar, i) => (
                  <ScrollReveal key={pillar.title} delay={i * 80}>
                    <div
                      className="group relative p-6 lg:p-8 rounded-2xl border transition-all duration-500 cursor-default hover:-translate-y-2 hover:shadow-2xl"
                      style={{
                        backgroundColor: 'rgba(255,255,255,0.85)',
                        borderColor: i === 1 ? 'rgba(184,200,216,0.5)' : 'rgba(22,42,34,0.15)',
                      }}
                    >
                      {/* Large animated icon */}
                      <div className={`w-44 h-44 mx-auto mb-5 ${i === 2 ? 'relative' : ''}`}>
                        <ESGLiveIcon
                          index={i}
                          mouseX={mousePos.x - 0.5}
                          mouseY={mousePos.y - 0.5}
                          time={time}
                        />
                      </div>

                      <h3
                        className="font-heading text-xl font-bold mb-3 text-center"
                        style={{ color: pillar.color }}
                      >
                        {pillar.title}
                      </h3>

                      <ul className="space-y-2.5">
                        {pillar.items.map((item) => (
                          <li
                            key={item}
                            className="text-sm text-brand-black/70 flex items-start gap-2.5 leading-relaxed"
                          >
                            <span
                              className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0"
                              style={{ backgroundColor: pillar.color }}
                            />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </ScrollReveal>
                ))}
              </div>

              {/* Key principle */}
              <ScrollReveal delay={300}>
                <div className="mt-10 text-center">
                  <div
                    className="inline-block p-6 lg:p-8 rounded-2xl"
                    style={{ backgroundColor: 'rgba(22,42,34,0.04)', border: '1px solid rgba(22,42,34,0.1)' }}
                  >
                    <p className="text-xs font-bold uppercase tracking-[0.15em] mb-2" style={{ color: '#B8C8D8' }}>
                      Key Principle
                    </p>
                    <p className="font-heading text-xl lg:text-2xl font-bold" style={{ color: '#162A22' }}>
                      &ldquo;Merit before margin &mdash; value before volume.&rdquo;
                    </p>
                    <p className="text-sm text-brand-black/60 mt-2 max-w-2xl mx-auto leading-relaxed">
                      We are not interested in profit without added value. Every investment
                      must earn its place on merit, delivering tangible benefits for partners,
                      communities, and the environment.
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          GOVERNANCE & COMPLIANCE
          ════════════════════════════════════════════ */}
      <SectionWrapper dark>
        <ScrollReveal>
          <p className="text-brand-blue/60 text-sm font-bold uppercase tracking-[0.2em] text-center mb-2">
            — Governance —
          </p>
          <h2 className="font-heading text-3xl lg:text-4xl font-bold text-white text-center mb-12">
            Governance &amp; Compliance
          </h2>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 max-w-6xl mx-auto">
          {compliancePillars.map((item, i) => (
            <ScrollReveal key={item.title} delay={i * 80}>
              <div className="group p-6 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all duration-300 cursor-default h-full flex flex-col">
                <div className="w-8 h-8 rounded-full bg-brand-blue/20 flex items-center justify-center mb-3">
                  <span className="text-sm font-bold text-brand-blue">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <h3 className="font-heading text-lg font-bold text-white mb-2">{item.title}</h3>
                <p className="text-white/55 text-sm leading-relaxed flex-1">{item.text}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </SectionWrapper>
    </>
  );
}