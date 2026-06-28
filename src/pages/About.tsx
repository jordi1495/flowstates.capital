import { useRef, useState, useEffect } from 'react';
import PageMeta from '../components/PageMeta';
import SectionWrapper from '../components/SectionWrapper';
import ScrollReveal from '../components/ScrollReveal';
import ConvergenceScene3D from '../components/ConvergenceScene3D';


// ========================================================================
// FLOWSTATE ICONS — animated SVG icons representing "flow state"
// ========================================================================

/** Mission icon: concentric pulsing ripples — focus, convergence, the moment */
function FlowMissionIcon({ t }: { t: number }) {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
      <defs>
        <radialGradient id="missionGlow">
          <stop offset="0%" stopColor="#B8C8D8" stopOpacity="0.4"/>
          <stop offset="100%" stopColor="#B8C8D8" stopOpacity="0"/>
        </radialGradient>
      </defs>
      {/* Central glow */}
      <circle cx="50" cy="50" r={22 + Math.sin(t * 0.5) * 4} fill="url(#missionGlow)" opacity={0.25 + Math.sin(t * 0.4) * 0.08} />
      {/* Pulsing concentric rings */}
      {[0, 1, 2, 3, 4].map((i) => {
        const baseR = 8 + i * 9;
        const pulse = Math.sin(t * 0.6 + i * 0.7) * 0.25 + 0.75;
        const r = baseR * pulse;
        const alpha = 0.35 - i * 0.06 + Math.sin(t * 0.4 + i) * 0.06;
        return (
          <circle key={`r-${i}`}
            cx="50" cy="50" r={r}
            fill="none"
            stroke="#B8C8D8"
            strokeWidth={i === 0 ? 1.2 : 0.5}
            opacity={alpha}
            strokeDasharray={i % 2 === 0 ? 'none' : '3 3'}
            strokeDashoffset={-t * 15}
          />
        );
      })}
      {/* Core dot */}
      <circle cx="50" cy="50" r={3.5 + Math.sin(t * 0.5) * 0.8} fill="#B8C8D8" opacity={0.7 + Math.sin(t * 0.4) * 0.15} />
      {/* Orbiting satellites */}
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2 + t * 0.5 + i * 0.5;
        const r = 18 + Math.sin(t * 0.3 + i) * 3;
        return (
          <circle key={`s-${i}`}
            cx={50 + Math.cos(a) * r}
            cy={50 + Math.sin(a) * r}
            r={2 + Math.sin(t * 0.6 + i) * 0.3}
            fill="#E8E1D6"
            opacity={0.3 + Math.sin(t * 0.4 + i) * 0.08}
          />
        );
      })}
      {/* Subtle outer pulse wave */}
      <circle cx="50" cy="50" r={42 + Math.sin(t * 0.2) * 3} fill="none" stroke="#B8C8D8" strokeWidth="0.3" opacity={0.06 + Math.sin(t * 0.15) * 0.03} />
    </svg>
  );
}

/** Vision icon: flowing streams converging to a point — direction, becoming */
function FlowVisionIcon({ t }: { t: number }) {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="visionFlow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E8E1D6" stopOpacity="0.5"/>
          <stop offset="100%" stopColor="#B8C8D8" stopOpacity="0.15"/>
        </linearGradient>
        <radialGradient id="visionCore">
          <stop offset="0%" stopColor="#E8E1D6" stopOpacity="0.5"/>
          <stop offset="100%" stopColor="#E8E1D6" stopOpacity="0"/>
        </radialGradient>
      </defs>
      {/* Core convergence point */}
      <circle cx="50" cy="52" r={26 + Math.sin(t * 0.5) * 5} fill="url(#visionCore)" opacity={0.2 + Math.sin(t * 0.4) * 0.06} />
      {/* Three flowing streams converging */}
      {[
        { sx: 5, sy: 10, cp1: 30, cp2: 45 },
        { sx: 12, sy: 50, cp1: 30, cp2: 50 },
        { sx: 5, sy: 90, cp1: 30, cp2: 55 },
      ].map((stream, si) => (
        <g key={`stream-${si}`}>
          {/* Stream path */}
          <path
            d={`M ${stream.sx} ${stream.sy} Q ${stream.cp1 + Math.sin(t * 0.5 + si) * 8} ${stream.sy + Math.cos(t * 0.4 + si) * 6}, ${stream.cp2} ${52 + Math.sin(t * 0.3 + si) * 3}`}
            fill="none"
            stroke="url(#visionFlow)"
            strokeWidth="1"
            opacity={0.35 + Math.sin(t * 0.35 + si) * 0.08}
            strokeDasharray="3 4"
            strokeDashoffset={-t * 20 + si * 10}
          />
          {/* Particles along stream */}
          {[0.2, 0.4, 0.6, 0.8].map((progress, pi) => {
            const px = stream.sx + (stream.cp2 - stream.sx) * progress + Math.sin(t * 0.6 + si + pi) * 4;
            const py = stream.sy + (52 - stream.sy) * progress + Math.cos(t * 0.5 + si + pi) * 4;
            const pulse = Math.sin(t * 0.7 + si + pi) * 0.3 + 0.7;
            return (
              <circle key={`sp-${si}-${pi}`}
                cx={px} cy={py}
                r={1.5 + pulse * 0.8}
                fill={si === 1 ? '#E8E1D6' : '#B8C8D8'}
                opacity={0.2 + pulse * 0.12}
              />
            );
          })}
        </g>
      ))}
      {/* Convergence dot */}
      <circle cx="50" cy="52" r={4 + Math.sin(t * 0.5) * 1} fill="#E8E1D6" opacity={0.65 + Math.sin(t * 0.4) * 0.12} />
      <circle cx="50" cy="52" r={6 + Math.sin(t * 0.5) * 1.5} fill="none" stroke="#E8E1D6" strokeWidth="0.6" opacity={0.2 + Math.sin(t * 0.3) * 0.05} />
      {/* Radiating outward from convergence */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2 + t * 0.2;
        const r = 12 + Math.sin(t * 0.3 + i) * 3;
        return (
          <line key={`rad-${i}`}
            x1="50" y1="52"
            x2={50 + Math.cos(a) * r}
            y2={52 + Math.sin(a) * r}
            stroke="#E8E1D6"
            strokeWidth="0.3"
            opacity={0.08 + Math.sin(t * 0.25 + i) * 0.03}
          />
        );
      })}
      {/* Floating ambient particles */}
      {[0, 1, 2, 3].map((i) => (
        <circle key={`amb-${i}`}
          cx={80 + Math.sin(t * 0.4 + i) * 5}
          cy={15 + i * 25 + Math.cos(t * 0.35 + i) * 4}
          r={1.5 + Math.sin(t * 0.5 + i) * 0.3}
          fill="#B8C8D8"
          opacity={0.08 + Math.sin(t * 0.3 + i) * 0.03}
        />
      ))}
    </svg>
  );
}

// ========================================================================
// OUR STORY TEXT
// ========================================================================
const ourStoryParagraphs = [
  `Flowstate Capital was founded on a simple belief: exceptional investments are never created by chance. They emerge when the right people, capital, expertise and timing come together.`,
  `Inspired by the principles of Flowstate — the moment where preparation meets opportunity — we built an international private equity firm that combines institutional discipline with entrepreneurial thinking. We believe our role extends far beyond providing capital. By working closely with founders, management teams and investors, we actively contribute to the strategic and operational development of the businesses we support. Whether through financing, international expansion, legal and regulatory expertise, commercial growth or the implementation of Artificial Intelligence, we create value by becoming part of the journey.`,
  `Headquartered in Switzerland, with offices across Europe, the Middle East and North America, Flowstate Capital invests across Real Estate, Artificial Intelligence, Life Science & Pharma and Asset Management, connecting international capital with long-term opportunities.`,
  `Flowstate Capital is led by its three co-founders — Willem Leushuis Jr., Mees Bulens and Jordi van Uden — who have built and operated businesses together across multiple industries for many years. Their complementary backgrounds in investments, finance, law, business development, technology and life sciences enable Flowstate Capital to approach every opportunity from multiple perspectives while remaining united by a shared philosophy and long-term vision.`,
  `Beyond the founding team, Flowstate Capital is supported by an international team of professionals and an extensive network of external specialists, advisors and strategic partners. This multidisciplinary ecosystem enables us to provide hands-on expertise across jurisdictions, industries and every stage of the investment lifecycle, ensuring that each investment benefits from the right knowledge, experience and execution when it matters most.`,
];

// ========================================================================
// PAGE
// ========================================================================
export default function About() {
  const [, forceUpdate] = useState(0);
  const timeRef = useRef(0);

  // 60fps animation tick for flowstate icons
  useEffect(() => {
    let raf: number;
    const tick = () => {
      timeRef.current += 0.016;
      forceUpdate(n => n + 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <>
      <PageMeta path="/about" />

      {/* ══════════════════════════════════════════════════
          HERO — Convergence 3D geometric scene
          ══════════════════════════════════════════════════ */}
      <section className="relative bg-brand-green pt-28 lg:pt-36 pb-20 lg:pb-28 overflow-hidden min-h-[70vh] flex items-center">
        <ConvergenceScene3D />
        <div className="absolute inset-0 bg-gradient-to-b from-brand-green/50 via-transparent to-brand-green/60 pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center w-full">
          <ScrollReveal>
            <h1 className="font-heading text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-[0.95] tracking-tight">
              <span>Investing is art,</span>
              <br />
              <span className="text-brand-beige">not science</span>
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-white/60 max-w-2xl mx-auto leading-relaxed">
              Founded on the belief that exceptional outcomes emerge at the intersection of
              vision, precision, partnership, and timing.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          OUR STORY — premium animated card
          ════════════════════════════════════════════ */}
      <section className="py-16 lg:py-22" style={{ backgroundColor: '#B8C8D8' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="relative overflow-hidden rounded-2xl shadow-xl"
              style={{ backgroundColor: 'rgba(255,255,255,0.82)', backdropFilter: 'blur(12px)' }}
            >
              {/* Animated border glow effect via pseudo-element simulation */}
              <div
                className="absolute inset-0 rounded-2xl pointer-events-none"
                style={{
                  padding: '1px',
                  background: 'linear-gradient(135deg, rgba(184,200,216,0.5), rgba(22,42,34,0.3), rgba(184,200,216,0.2), rgba(232,225,214,0.4), rgba(184,200,216,0.5))',
                  backgroundSize: '300% 300%',
                  animation: 'border-glow 10s ease-in-out infinite',
                  WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                  WebkitMaskComposite: 'xor',
                  maskComposite: 'exclude',
                }}
              />

              <div className="relative z-10 p-8 sm:p-10 lg:p-14">
                <span className="inline-block text-brand-blue text-xs font-bold uppercase tracking-[0.25em] mb-6">
                  Our Story
                </span>

                <div className="space-y-5 text-brand-black/75 leading-relaxed">
                  {ourStoryParagraphs.map((paragraph, i) => (
                    <p key={i} className="text-[15px] sm:text-base">
                      {paragraph}
                    </p>
                  ))}
                </div>

                {/* Subtle bottom accent line */}
                <div className="mt-10 flex justify-center">
                  <div
                    className="h-px w-32"
                    style={{
                      background: 'linear-gradient(90deg, transparent, rgba(22,42,34,0.2), transparent)',
                    }}
                  />
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          MISSION & VISION — equal-height cards with flowstate icons
          ════════════════════════════════════════════ */}
      <SectionWrapper dark className="relative overflow-hidden">
        <div className="relative z-10 max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10">
            {/* ─── MISSION ─── */}
            <ScrollReveal>
              <div className="group relative overflow-hidden rounded-2xl bg-white/[0.04] backdrop-blur-sm border border-white/10 p-8 lg:p-10 h-full flex flex-col hover:border-brand-blue/20 transition-colors duration-500">
                {/* Flowstate icon */}
                <div className="mb-6 w-16 h-16 mx-auto">
                  <FlowMissionIcon t={timeRef.current} />
                </div>
                <h3 className="font-heading text-2xl lg:text-3xl font-bold text-white mb-4 text-center">
                  Our Mission
                </h3>
                <p className="text-white/70 leading-relaxed text-sm lg:text-base text-center flex-1">
                  To build lasting value by investing in businesses that deserve to succeed — not only because they generate attractive financial returns, but because they make a meaningful contribution to society. We actively support our portfolio companies through capital, expertise, technology and strategic partnerships, creating sustainable growth for investors, entrepreneurs and the communities they serve.
                </p>
              </div>
            </ScrollReveal>

            {/* ─── VISION ─── */}
            <ScrollReveal delay={100}>
              <div className="group relative overflow-hidden rounded-2xl bg-white/[0.04] backdrop-blur-sm border border-white/10 p-8 lg:p-10 h-full flex flex-col hover:border-brand-beige/20 transition-colors duration-500">
                {/* Flowstate icon */}
                <div className="mb-6 w-16 h-16 mx-auto">
                  <FlowVisionIcon t={timeRef.current} />
                </div>
                <h3 className="font-heading text-2xl lg:text-3xl font-bold text-white mb-4 text-center">
                  Our Vision
                </h3>
                <p className="text-white/70 leading-relaxed text-sm lg:text-base text-center flex-1">
                  To build a global investment ecosystem where entrepreneurs, investors and industry experts come together to create lasting value. We aspire to be more than an investment firm — becoming the trusted long-term partner behind the world&apos;s most ambitious companies and transformative opportunities.
                </p>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </SectionWrapper>
    </>
  );
}