import { useState } from 'react';
import PageMeta from '../components/PageMeta';
import SectionWrapper from '../components/SectionWrapper';
import ScrollReveal from '../components/ScrollReveal';
import CTAButton from '../components/CTAButton';
import ServicesOrbitalScene from '../components/ServicesOrbitalScene';
import { servicePillars } from '../data/siteContent';
import {
  FinanceIcon3D,
  NetworkIcon3D,
  LegalIcon3D,
  BizDevIcon3D,
  StrategyIcon3D,
} from '../components/PillarIcons3D';

const pillarIcons3D = [FinanceIcon3D, NetworkIcon3D, LegalIcon3D, BizDevIcon3D, StrategyIcon3D];
const romanNumerals = ['I', 'II', 'III', 'IV', 'V'];

export default function Services() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <>
      <PageMeta path="/services" />

      {/* ════════════════════════════════════════════
          HERO — The Flowstate Constellation
          ════════════════════════════════════════════ */}
      <section className="relative bg-brand-green pt-24 lg:pt-36 pb-16 lg:pb-24 overflow-hidden min-h-[60vh] flex items-center">
        <ServicesOrbitalScene />
        <div className="absolute inset-0 bg-gradient-to-b from-brand-green/40 via-transparent to-brand-green/70 pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center w-full">
          <ScrollReveal>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
              Our Services
            </h1>
            <p className="mt-6 text-lg text-white/60 max-w-3xl mx-auto leading-relaxed">
              Exceptional businesses are never built on capital alone. Our five pillars combine expertise,
              execution and trusted partnerships to create sustainable long-term value.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          THE FIVE PILLARS
          ════════════════════════════════════════════ */}
      <SectionWrapper className="pb-4 relative z-20">
        <ScrollReveal>
          <p className="text-brand-green text-sm font-bold uppercase tracking-[0.2em] text-center mb-4">
            — The Pillars of Flowstate —
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 lg:gap-3 items-stretch relative z-10">
          {servicePillars.map((pillar, i) => {
            const Icon3D = pillarIcons3D[i];
            const isHovered = hoveredIndex === i;
            const anyHovered = hoveredIndex !== null;
            const dimmed = anyHovered && !isHovered;

            return (
              <ScrollReveal key={pillar.title} delay={i * 80} className="flex">
                <div
                  className="group relative cursor-pointer h-full w-full"
                  onMouseEnter={() => setHoveredIndex(i)}
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  {/* Outer glow ring on hover */}
                  <div
                    className={`absolute -inset-1 rounded-[18px] transition-all duration-700 ease-out pointer-events-none ${
                      isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                    }`}
                    style={{
                      background: 'radial-gradient(ellipse at center, rgba(184,200,216,0.18) 0%, rgba(22,42,34,0.06) 50%, transparent 70%)',
                      filter: 'blur(12px)',
                    }}
                  />

                  {/* Main card */}
                  <div
                    className={`relative h-full rounded-2xl flex flex-col transition-all duration-500 ease-out overflow-hidden ${
                      isHovered
                        ? 'scale-[1.03] -translate-y-2 shadow-[0_24px_50px_-12px_rgba(22,42,34,0.25)]'
                        : dimmed
                          ? 'scale-[0.97] opacity-60'
                          : 'scale-100 shadow-[0_4px_20px_-8px_rgba(0,0,0,0.06)]'
                    }`}
                    style={{
                      background: 'linear-gradient(180deg, #ffffff 0%, #f9f8f5 40%, #f2f0eb 70%, #ebe7e0 100%)',
                      border: isHovered
                        ? '1px solid rgba(184,200,216,0.35)'
                        : '1px solid rgba(22,42,34,0.06)',
                    }}
                  >
                    {/* Subtle marble texture */}
                    <div
                      className="pointer-events-none absolute inset-0 opacity-[0.025] mix-blend-overlay"
                      style={{
                        backgroundImage:
                          'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23B8C8D8\' fill-opacity=\'0.4\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
                      }}
                    />

                    {/* Inner radiance on hover */}
                    <div
                      className={`absolute inset-0 transition-opacity duration-500 pointer-events-none ${
                        isHovered ? 'opacity-100' : 'opacity-0'
                      }`}
                      style={{
                        background: 'radial-gradient(ellipse 60% 40% at 50% 35%, rgba(184,200,216,0.12) 0%, transparent 70%)',
                      }}
                    />

                    {/* ─── TOP SECTION ─── */}
                    <div className="relative px-4 pt-5 pb-2 flex-shrink-0 z-10">
                      {/* Roman numeral */}
                      <div className="flex items-center justify-center gap-2 mb-3">
                        <div className="flex-1 max-w-[40px]">
                          <div className={`h-px transition-all duration-500 ${
                            isHovered
                              ? 'bg-gradient-to-r from-transparent via-brand-green/35 to-transparent'
                              : 'bg-gradient-to-r from-transparent via-brand-green/15 to-transparent'
                          }`} />
                        </div>
                        <span
                          className={`text-[10px] font-bold tracking-[0.25em] transition-all duration-500 ${
                            isHovered
                              ? 'text-brand-green scale-110'
                              : 'text-brand-green/50'
                          }`}
                          style={{ fontFamily: 'serif', fontStyle: 'italic' }}
                        >
                          {romanNumerals[i]}
                        </span>
                        <div className="flex-1 max-w-[40px]">
                          <div className={`h-px transition-all duration-500 ${
                            isHovered
                              ? 'bg-gradient-to-r from-transparent via-brand-green/35 to-transparent'
                              : 'bg-gradient-to-r from-transparent via-brand-green/15 to-transparent'
                          }`} />
                        </div>
                      </div>

                      {/* ★ 3D ICON — large, prominent, animated */}
                      <div className="w-full aspect-[5/4] mb-1 relative overflow-hidden">
                        <div
                          className={`absolute inset-0 transition-all duration-500 ${
                            isHovered ? 'scale-[1.12]' : 'scale-100'
                          }`}
                        >
                          <Icon3D active={isHovered} />
                        </div>
                      </div>
                      {/* Title */}
                      <div className="flex items-center justify-center min-h-[3rem] mt-2">
                        <h3
                          className={`font-heading text-base font-bold text-center leading-tight transition-all duration-500 ${
                            isHovered ? 'text-brand-green scale-105' : 'text-brand-green/80'
                          }`}
                        >
                          {pillar.title}
                        </h3>
                      </div>
                    </div>

                    {/* ─── SHAFT SECTION ─── */}
                    <div className="relative px-5 pb-5 flex-1 flex flex-col justify-center z-10">
                      {/* Fluting decoration */}
                      <div className="flex justify-center gap-1.5 mb-3">
                        {[0, 1, 2, 3, 4, 5].map(fluteIdx => (
                          <div
                            key={fluteIdx}
                            className={`w-2.5 h-px transition-all duration-500 ${
                              isHovered
                                ? 'bg-brand-green/30'
                                : 'bg-brand-green/8'
                            }`}
                          />
                        ))}
                      </div>
                      <p className={`text-sm leading-relaxed text-center transition-all duration-500 ${
                        isHovered ? 'text-brand-green/85' : 'text-brand-green/70'
                      }`}>
                        {pillar.description}
                      </p>
                    </div>

                    {/* ─── BASE SECTION ─── */}
                    <div className="relative flex-shrink-0 z-10">
                      <div
                        className={`h-3 w-full transition-all duration-500 ${
                          isHovered
                            ? 'opacity-100'
                            : 'opacity-40'
                        }`}
                        style={{
                          background: isHovered
                            ? 'linear-gradient(90deg, #162A22 0%, #162A22 50%, #162A22 100%)'
                            : 'linear-gradient(90deg, rgba(22,42,34,0.15) 0%, rgba(22,42,34,0.1) 50%, rgba(22,42,34,0.15) 100%)',
                        }}
                      />
                      <div
                        className={`h-2 w-[90%] mx-auto rounded-b-lg transition-all duration-500 ${
                          isHovered ? 'opacity-70' : 'opacity-25'
                        }`}
                        style={{
                          background: 'linear-gradient(90deg, rgba(22,42,34,0.25), rgba(22,42,34,0.12), rgba(22,42,34,0.25))',
                        }}
                      />
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Base inscription */}
        <div className="mt-12 text-center">
          <ScrollReveal>
            <div className="flex items-center justify-center gap-3">
              <div className="w-16 h-px bg-gradient-to-r from-transparent via-brand-green/20 to-transparent" />
              <span className="text-[10px] tracking-[0.3em] text-brand-green/60 uppercase" style={{ fontFamily: 'serif', fontStyle: 'italic' }}>
                Senatus Populusque Flowstatus
              </span>
              <div className="w-16 h-px bg-gradient-to-r from-transparent via-brand-green/20 to-transparent" />
            </div>
          </ScrollReveal>
        </div>
      </SectionWrapper>

      {/* ════════════════════════════════════════════
          CTA
          ════════════════════════════════════════════ */}
      <SectionWrapper dark>
        <div className="text-center">
          <ScrollReveal>
            <h2 className="font-heading text-3xl lg:text-4xl font-bold text-white mb-4">
              Ready to build?
            </h2>
            <p className="text-white/60 mb-8 max-w-2xl mx-auto">
              Contact us to discuss how Flowstate Capital can support your next venture.
            </p>
            <CTAButton to="/contact" variant="primary">
              Contact Us
            </CTAButton>
          </ScrollReveal>
        </div>
      </SectionWrapper>
    </>
  );
}