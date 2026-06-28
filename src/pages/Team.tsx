import { useState } from 'react';
import PageMeta from '../components/PageMeta';
import SectionWrapper from '../components/SectionWrapper';
import ScrollReveal from '../components/ScrollReveal';
import TreeOfExpertise3D from '../components/TreeOfExpertise3D';
import { teamMembers } from '../data/siteContent';
import {
  Briefcase,
  Building2,
  PieChart,
  BrainCircuit,
  FlaskConical,
  Plane,
  BookOpen,
  TrendingUp,
} from 'lucide-react';

interface ExpertiseArea {
  name: string;
  desc: string;
  icon: React.ReactNode;
}

const expertiseAreas: ExpertiseArea[] = [
  { name: 'Private Equity', desc: 'Fund formation, deal structuring, and value creation strategies across growth and buyout opportunities.', icon: <Briefcase className="w-5 h-5" /> },
  { name: 'Real Estate', desc: 'Acquisition, development, and asset management across residential, commercial, and hospitality sectors.', icon: <Building2 className="w-5 h-5" /> },
  { name: 'Asset Management', desc: 'Institutional-grade portfolio construction, risk management, and multi-asset class allocation.', icon: <PieChart className="w-5 h-5" /> },
  { name: 'AI & Technology', desc: 'Investment in AI infrastructure, enterprise software, and transformative technology platforms.', icon: <BrainCircuit className="w-5 h-5" /> },
  { name: 'Life Science', desc: 'Therapeutic development, medical devices, diagnostics, and digital health innovation.', icon: <FlaskConical className="w-5 h-5" /> },
  { name: 'Cross-Border', desc: 'Multi-jurisdictional transaction execution, regulatory navigation, and international market entry.', icon: <Plane className="w-5 h-5" /> },
  { name: 'Legal', desc: 'Corporate structuring, tax optimization, compliance frameworks, and regulatory advisory.', icon: <BookOpen className="w-5 h-5" /> },
  { name: 'Business Dev.', desc: 'Go-to-market strategy, partnership development, and commercial scaling.', icon: <TrendingUp className="w-5 h-5" /> },
];

export default function Team() {
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [hoveredExpertise, setHoveredExpertise] = useState<number | null>(null);

  return (
    <>
      <PageMeta path="/team" />

      {/* ════════════════════════════════════════════
          HERO — 3D Tree of Expertise
          ════════════════════════════════════════════ */}
      <section className="relative bg-brand-green pt-28 lg:pt-36 pb-20 lg:pb-28 overflow-hidden min-h-[70vh] flex items-center">
        <TreeOfExpertise3D />
        <div className="absolute inset-0 bg-gradient-to-b from-brand-green/30 via-transparent to-brand-green/55 pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center w-full">
          <ScrollReveal>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
              Our Team
            </h1>
            <p className="mt-6 text-lg text-white/60 max-w-3xl mx-auto leading-relaxed">
              Three partners, one vision. Experienced professionals with multidisciplinary expertise across
              private equity, finance, real estate, AI, and life science.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          FOUNDERS — Headshot cards with hover zoom
          ════════════════════════════════════════════ */}
      <SectionWrapper>
        <ScrollReveal>
          <h2 className="font-heading text-3xl lg:text-4xl font-bold text-brand-green text-center mb-12">
            The Visionaries
          </h2>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10 max-w-5xl mx-auto">
          {teamMembers.map((member, i) => (
            <ScrollReveal key={member.name} delay={i * 100}>
              <div
                onMouseEnter={() => setHoveredCard(i)}
                onMouseLeave={() => setHoveredCard(null)}
                className="group relative rounded-2xl overflow-hidden bg-white shadow-md hover:shadow-2xl transition-all duration-500 cursor-default"
              >
                {/* Photo — headshot crop, zoom on hover */}
                <div className="relative aspect-[3/4] overflow-hidden">
                  <img
                    src={member.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=162A22&color=E8E1D6&size=400`}
                    alt={member.name}
                    className={`w-full h-full object-cover transition-all duration-700 ease-out ${
                      hoveredCard === i ? 'scale-110' : 'scale-100'
                    }`}
                    style={{ objectPosition: '50% 15%' }}
                  />
                  {/* Subtle bottom fade */}
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white/90 to-transparent pointer-events-none" />
                </div>

                {/* Info */}
                <div className="relative px-6 pb-7 pt-2 text-center">
                  <h3 className="font-heading text-xl font-bold text-brand-green">
                    {member.name}
                  </h3>
                  <p className="text-sm text-brand-black/65 leading-relaxed mt-3 max-w-sm mx-auto">
                    {member.bio}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </SectionWrapper>

      {/* ════════════════════════════════════════════
          EXPERTISE — Clean grid showcase
          ════════════════════════════════════════════ */}
      <SectionWrapper dark className="relative overflow-hidden">
        {/* Subtle ambient light */}
        <div className="absolute inset-0 opacity-[0.03]">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-brand-blue blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full bg-brand-blue blur-3xl" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto">
          <ScrollReveal>
            <p className="text-brand-blue/60 text-sm font-bold uppercase tracking-[0.2em] text-center mb-2">
              — Expertise —
            </p>
            <h2 className="font-heading text-3xl lg:text-4xl font-bold text-white text-center mb-14">
              Multidisciplinary Mastery
            </h2>
          </ScrollReveal>

          {/* 4x2 Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {expertiseAreas.map((area, i) => {
              const isHovered = hoveredExpertise === i;
              return (
                <ScrollReveal key={area.name} delay={i * 60}>
                  <div
                    onMouseEnter={() => setHoveredExpertise(i)}
                    onMouseLeave={() => setHoveredExpertise(null)}
                    className="group relative rounded-xl border transition-all duration-400 cursor-default overflow-hidden h-full"
                    style={{
                      borderColor: isHovered
                        ? 'rgba(184,200,216,0.3)'
                        : 'rgba(255,255,255,0.06)',
                      backgroundColor: isHovered
                        ? 'rgba(255,255,255,0.04)'
                        : 'rgba(255,255,255,0.02)',
                    }}
                  >
                    <div
                      className="h-0.5 w-full transition-all duration-400"
                      style={{
                        background: isHovered
                          ? 'linear-gradient(90deg, #B8C8D8, #162A22, #B8C8D8)'
                          : 'linear-gradient(90deg, transparent, rgba(255,255,255,0.03), transparent)',
                      }}
                    />
                    <div className="p-5 lg:p-6">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center mb-4 transition-all duration-400 ${
                          isHovered
                            ? 'bg-gradient-to-br from-brand-blue/20 to-brand-green/20 scale-110 shadow-lg shadow-brand-blue/5'
                            : 'bg-white/5 group-hover:bg-white/[0.07]'
                        }`}
                      >
                        <span
                          className={`transition-all duration-400 ${
                            isHovered ? 'text-white scale-110' : 'text-white/40 group-hover:text-white/60'
                          }`}
                          style={{ display: 'flex' }}
                        >
                          {area.icon}
                        </span>
                      </div>
                      <h3
                        className={`font-heading text-sm font-bold transition-all duration-400 mb-2 ${
                          isHovered ? 'text-white' : 'text-white/70 group-hover:text-white/90'
                        }`}
                      >
                        {area.name}
                      </h3>
                      <p
                        className={`text-xs leading-relaxed transition-all duration-400 ${
                          isHovered ? 'text-white/60' : 'text-white/30 group-hover:text-white/40'
                        }`}
                      >
                        {area.desc}
                      </p>
                    </div>
                    {isHovered && (
                      <div className="absolute top-0 right-0 w-12 h-12 pointer-events-none">
                        <div
                          className="absolute top-0 right-0 w-6 h-6"
                          style={{
                            borderTop: '1px solid rgba(184,200,216,0.2)',
                            borderRight: '1px solid rgba(184,200,216,0.2)',
                          }}
                        />
                      </div>
                    )}
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </SectionWrapper>
    </>
  );
}