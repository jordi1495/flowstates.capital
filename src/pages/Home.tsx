import { useState } from 'react';
import PageMeta from '../components/PageMeta';
import { Link } from 'react-router-dom';
import SectionWrapper from '../components/SectionWrapper';
import SectionTitle from '../components/SectionTitle';
import CTAButton from '../components/CTAButton';
import ScrollReveal from '../components/ScrollReveal';
import FlowstateVisualization from '../components/FlowstateVisualization';
import PhilosophyValueCard from '../components/PhilosophyValueCard';
import { philosophyPillars, sectors, portfolioCompanies, offices, groupByTerritory } from '../data/siteContent';
import TerritoryPortfolioBox from '../components/TerritoryPortfolioBox';
import OfficeScene3D from '../components/OfficeScene3D';
export default function Home() {
  const territories = groupByTerritory(portfolioCompanies);
  const [expandedSector, setExpandedSector] = useState<number | null>(null);

  return (
    <>
      <PageMeta path="/" />

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center bg-brand-green overflow-hidden">
        {/* Animated particle flow background */}
        <FlowstateVisualization />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <ScrollReveal>
            <div className="max-w-4xl">
              <span className="inline-block text-brand-blue text-sm font-bold uppercase tracking-[0.2em] mb-6">
                Flowstate Capital
              </span>
              <h1 className="font-heading text-5xl sm:text-6xl lg:text-8xl font-bold text-white leading-[0.95] tracking-tight">
                Where Momentum
                <br />
                <span className="text-brand-beige">Meets Capital</span>
              </h1>
              <p className="mt-6 text-lg sm:text-xl text-white/60 max-w-xl leading-relaxed">
                Investing beyond capital by combining strategic expertise, international networks, and disciplined execution.
              </p>
              <div className="mt-10 flex flex-col sm:flex-row gap-4">
                <CTAButton to="/about" variant="primary">
                  Discover Our Philosophy
                </CTAButton>
                <CTAButton to="/portfolio" variant="primary">
                  View Our Portfolio
                </CTAButton>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Introduction — What is Flowstate */}
      <SectionWrapper dark className="relative overflow-hidden py-16 lg:py-20">
        <div className="max-w-2xl mx-auto px-4">
          <ScrollReveal>
            <div className="flowstate-card relative rounded-2xl bg-white/[0.03] backdrop-blur-sm p-6 sm:p-8 lg:p-10 text-center">
              <p className="flowstate-shimmer text-sm sm:text-base leading-relaxed max-w-lg mx-auto">
                The world's most exceptional companies don't succeed by chance.
                They reach a moment where everything aligns.
                We help you get there.
              </p>
              <div className="mt-5 pt-5 border-t border-white/[0.07]">
                <span className="block text-[10px] uppercase tracking-[0.3em] text-white/25 mb-1.5">
                  We call it
                </span>
                <span className="flowstate-shimmer font-heading text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-none">
                  Flowstate
                </span>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </SectionWrapper>

      {/* The Flowstate Philosophy — Interactive Value Cards */}
      <SectionWrapper>
        {/* Premium nav button — top of section */}
        <div className="flex justify-center mb-10">
          <ScrollReveal>
            <Link to="/about" className="btn-section-nav btn-section-nav-light">
              Deep Dive into Our Philosophy
              <span className="nav-arrow">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 7h12" />
                  <path d="M7 1l6 6-6 6" />
                </svg>
              </span>
            </Link>
          </ScrollReveal>
        </div>
        <SectionTitle
          title="The Flowstate Philosophy"
          subtitle=""
        />

        {/* ───── XL: Cross/Plus layout — Momentum dead center ───── */}
        <div className="hidden xl:grid grid-cols-3 grid-rows-3 gap-5 max-w-4xl mx-auto place-items-center">
          <div className="col-start-2 row-start-1 w-full">
            <PhilosophyValueCard title={philosophyPillars[0].title} description={philosophyPillars[0].description} index={0} />
          </div>
          <div className="col-start-1 row-start-2 w-full">
            <PhilosophyValueCard title={philosophyPillars[1].title} description={philosophyPillars[1].description} index={1} />
          </div>
          <div className="col-start-2 row-start-2 w-full z-10">
            <PhilosophyValueCard title={philosophyPillars[2].title} description={philosophyPillars[2].description} index={2} featured />
          </div>
          <div className="col-start-3 row-start-2 w-full">
            <PhilosophyValueCard title={philosophyPillars[3].title} description={philosophyPillars[3].description} index={3} />
          </div>
          <div className="col-start-2 row-start-3 w-full">
            <PhilosophyValueCard title={philosophyPillars[4].title} description={philosophyPillars[4].description} index={4} />
          </div>
        </div>

        {/* ───── LG ───── */}
        <div className="hidden lg:grid xl:hidden grid-cols-3 gap-5 max-w-3xl mx-auto">
          <div className="col-start-1 row-start-1 w-full">
            <PhilosophyValueCard title={philosophyPillars[0].title} description={philosophyPillars[0].description} index={0} />
          </div>
          <div className="col-start-3 row-start-1 w-full">
            <PhilosophyValueCard title={philosophyPillars[1].title} description={philosophyPillars[1].description} index={1} />
          </div>
          <div className="col-start-1 row-start-2 w-full">
            <PhilosophyValueCard title={philosophyPillars[3].title} description={philosophyPillars[3].description} index={3} />
          </div>
          <div className="col-start-2 row-start-2 w-full z-10">
            <PhilosophyValueCard title={philosophyPillars[2].title} description={philosophyPillars[2].description} index={2} featured />
          </div>
          <div className="col-start-3 row-start-2 w-full">
            <PhilosophyValueCard title={philosophyPillars[4].title} description={philosophyPillars[4].description} index={4} />
          </div>
        </div>

        {/* ───── SM/MD ───── */}
        <div className="hidden sm:grid lg:hidden gap-5 max-w-2xl mx-auto">
          <div className="grid grid-cols-2 gap-5">
            <PhilosophyValueCard title={philosophyPillars[0].title} description={philosophyPillars[0].description} index={0} />
            <PhilosophyValueCard title={philosophyPillars[1].title} description={philosophyPillars[1].description} index={1} />
          </div>
          <div className="max-w-sm mx-auto w-full">
            <PhilosophyValueCard title={philosophyPillars[2].title} description={philosophyPillars[2].description} index={2} featured />
          </div>
          <div className="grid grid-cols-2 gap-5">
            <PhilosophyValueCard title={philosophyPillars[3].title} description={philosophyPillars[3].description} index={3} />
            <PhilosophyValueCard title={philosophyPillars[4].title} description={philosophyPillars[4].description} index={4} />
          </div>
        </div>

        {/* ───── XS ───── */}
        <div className="grid grid-cols-1 sm:hidden gap-4 max-w-xs mx-auto">
          {philosophyPillars.map((pillar, i) => (
            <PhilosophyValueCard key={pillar.title} title={pillar.title} description={pillar.description} index={i} featured={i === 2} />
          ))}
        </div>
      </SectionWrapper>

      {/* Portfolio Focus — Our Investment Universe */}
      <SectionWrapper dark>
        <div className="flex justify-center mb-10">
          <ScrollReveal>
            <Link to="/sectors" className="btn-section-nav btn-section-nav-dark">
              Explore Our Investment Universe
              <span className="nav-arrow">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 7h12" />
                  <path d="M7 1l6 6-6 6" />
                </svg>
              </span>
            </Link>
          </ScrollReveal>
        </div>
        <div className="max-w-3xl mx-auto text-center mb-12 lg:mb-16">
          <h2 className="flowstate-shimmer font-heading text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight text-white">
            Our Investment Universe
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 lg:gap-6 max-w-4xl mx-auto">
          {sectors.map((sector, i) => {
            const isExpanded = expandedSector === i;
            return (
            <ScrollReveal key={sector.title} delay={i * 100}>
              <div
                onClick={() => setExpandedSector(isExpanded ? null : i)}
                className={`group relative overflow-hidden rounded-xl bg-white/5 border transition-all duration-500 cursor-pointer ${
                  isExpanded
                    ? 'border-brand-beige/40 bg-white/[0.08] scale-105 -translate-y-1.5 shadow-2xl'
                    : 'border-white/10 hover:border-brand-beige/40 hover:bg-white/[0.08] hover:scale-105 hover:-translate-y-1.5 hover:shadow-2xl'
                }`}
              >
                <div className="p-4 lg:p-5 transition-all duration-500">
                  <h3 className="flowstate-shimmer font-heading text-sm lg:text-base font-bold mb-1.5 tracking-wide uppercase">
                    {sector.title}
                  </h3>
                  <p className={`text-sm leading-relaxed transition-all duration-500 ${
                    isExpanded
                      ? 'text-white/75 line-clamp-none'
                      : 'text-white/55 line-clamp-2 group-hover:text-white/75 group-hover:line-clamp-none'
                  }`}>
                    {sector.description}
                  </p>
                </div>
                <div className={`absolute bottom-0 left-0 right-0 h-0.5 bg-brand-beige/40 transition-transform duration-500 origin-left ${
                  isExpanded ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                }`} />
              </div>
            </ScrollReveal>
          )})}
        </div>
      </SectionWrapper>
      {/* ───── Portfolio Preview — Territory Boxes ───── */}
      <SectionWrapper dark className="relative">
        <SectionTitle
          title="Flowstate's Enterprises"
          subtitle=""
          light
        />

        {/* Territory grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto">
          {territories.map((t, i) => (
            <ScrollReveal key={t.territory} delay={i * 80}>
              <TerritoryPortfolioBox territory={t.territory} companies={t.companies} />
            </ScrollReveal>
          ))}
        </div>

        <div className="mt-8 text-center">
          <CTAButton to="/portfolio" variant="primary">
            View Full Portfolio
          </CTAButton>
        </div>
      </SectionWrapper>

      {/* Our Global Presence — green background */}
      <SectionWrapper dark>
        <SectionTitle
          title="Our Global Presence"
          subtitle=""
          light
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {offices.map((office, i) => (
            <ScrollReveal key={office.city} delay={i * 80}>
              <div className="group relative overflow-hidden rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all duration-500 cursor-default h-full flex flex-col p-6">
                {/* 3D Scene */}
                <div className="w-full flex justify-center mb-4 opacity-60 md:opacity-80 group-hover:opacity-100 transition-opacity duration-500">
                  <OfficeScene3D country={office.country} />
                </div>

                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-heading text-xl font-bold text-white">{office.country}</p>
                    <p className="text-white/50 text-xs mt-0.5">{office.role}</p>
                  </div>
                  <span className="text-white/30 text-xs font-mono">{office.city}</span>
                </div>
                <p className="text-white/50 text-xs leading-relaxed mt-1 flex-1">{office.address}</p>

                {/* Hover shine overlay */}
                <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 glare-shine rounded-xl" />
              </div>
            </ScrollReveal>
          ))}
        </div>
      </SectionWrapper>

      {/* ───── Connect with the Flowstate — light blue ───── */}
      <section className="py-20 lg:py-28" style={{ backgroundColor: '#B8C8D8' }}>
        <div className="text-center max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-green leading-tight mb-6">
              Ready to Trust the Flowstate?
            </h2>
            <p className="text-brand-green/70 text-lg leading-relaxed mb-10 max-w-xl mx-auto">
              Whether you're an investor seeking for reliable asset management, company seeking assistance or a founder with a vision — let's connect.
            </p>
            <CTAButton to="/contact" variant="primary">
              Start the Conversation
            </CTAButton>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}