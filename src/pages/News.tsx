import { useState } from 'react';
import PageMeta from '../components/PageMeta';
import SectionWrapper from '../components/SectionWrapper';
import ScrollReveal from '../components/ScrollReveal';
import NewsConstellationCanvas from '../components/NewsConstellationCanvas';
import { newsArticles } from '../data/siteContent';

export default function News() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <>
      <PageMeta path="/news" />

      {/* ═══ HERO — FlowstateVisualization 3D canvas ═══ */}
      <section className="relative bg-brand-green pt-28 lg:pt-36 pb-20 lg:pb-28 overflow-hidden min-h-[70vh] flex items-center">
        <NewsConstellationCanvas />
        <div className="absolute inset-0 bg-gradient-to-b from-brand-green/30 via-transparent to-brand-green pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center w-full">
          <ScrollReveal>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
              News & Insights
            </h1>
          </ScrollReveal>
        </div>
      </section>

      {/* ═══ Articles — hover-to-expand ═══ */}
      <SectionWrapper>
        <div className="max-w-5xl mx-auto space-y-6 lg:space-y-8">
          {newsArticles.map((article, i) => {
            const isExpanded = expandedId === article.id;
            return (
              <ScrollReveal key={article.id} delay={i * 80}>
                <div
                  onMouseEnter={() => setExpandedId(article.id)}
                  onMouseLeave={() => setExpandedId(null)}
                  className={`group relative rounded-2xl transition-all duration-500 cursor-default overflow-hidden ${
                    isExpanded
                      ? 'bg-white shadow-2xl shadow-brand-blue/10 scale-[1.02]'
                      : 'bg-white/60 shadow-sm hover:shadow-md hover:bg-white'
                  }`}
                >
                  {/* Hover gradient accent */}
                  <div
                    className={`absolute top-0 left-0 w-1 h-full transition-all duration-500 ${
                      isExpanded ? 'opacity-100' : 'opacity-0 group-hover:opacity-60'
                    }`}
                    style={{
                      background: 'linear-gradient(180deg, #162A22, #B8C8D8)',
                    }}
                  />

                  <div className="p-6 lg:p-8 pl-7 lg:pl-9">
                    {/* Meta row */}
                    <div className="flex items-center gap-3 mb-3">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-[0.15em] px-2.5 py-1 rounded-full transition-all duration-300 ${
                          isExpanded ? 'bg-brand-green text-white' : 'bg-brand-blue/15 text-brand-blue'
                        }`}
                      >
                        {article.category}
                      </span>
                      <span className={`text-xs transition-colors duration-300 ${isExpanded ? 'text-brand-black/50' : 'text-brand-black/30'}`}>
                        {article.date}
                      </span>
                    </div>

                    {/* Title */}
                    <h3
                      className={`font-heading text-xl lg:text-2xl font-bold transition-colors duration-300 mb-2 ${
                        isExpanded ? 'text-brand-green' : 'text-brand-green/90 group-hover:text-brand-green'
                      }`}
                    >
                      {article.title}
                    </h3>

                    {/* Excerpt — always visible */}
                    <p
                      className={`text-sm leading-relaxed transition-all duration-500 ${
                        isExpanded ? 'text-brand-black/80' : 'text-brand-black/60'
                      }`}
                    >
                      {article.excerpt}
                    </p>

                    {/* Full content — revealed on hover */}
                    <div
                      className={`overflow-hidden transition-all duration-500 ease-in-out ${
                        isExpanded ? 'max-h-96 opacity-100 mt-4' : 'max-h-0 opacity-0'
                      }`}
                    >
                      <div
                        className="pt-4 border-t"
                        style={{ borderColor: 'rgba(22,42,34,0.08)' }}
                      >
                        <p className="text-sm leading-relaxed text-brand-black/70">
                          {article.content}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </SectionWrapper>

      {/* Follow on LinkedIn */}
      <SectionWrapper dark>
        <div className="text-center max-w-3xl mx-auto">
          <ScrollReveal>
            <p className="text-white/60 text-lg">
              More articles and insights coming soon. Follow us on{' '}
              <a
                href="https://linkedin.com/company/flowstatecapital"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-blue hover:text-white underline transition-colors"
              >
                LinkedIn
              </a>{' '}
              for the latest updates.
            </p>
          </ScrollReveal>
        </div>
      </SectionWrapper>
    </>
  );
}