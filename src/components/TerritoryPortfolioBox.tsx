// ============================================================================
// TerritoryPortfolioBox — Territory-based portfolio card with company navigation
// ============================================================================

import { useState } from 'react';
import type { PortfolioCompany } from '../data/siteContent';
import TerritoryScene3D from './TerritoryScene3D';
import Flag3D from './Flag3D';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  territory: string;
  companies: PortfolioCompany[];
}

export default function TerritoryPortfolioBox({ territory, companies }: Props) {
  const [activeIdx, setActiveIdx] = useState(0);
  const company = companies[activeIdx];
  const multi = companies.length > 1;

  const prev = () => setActiveIdx((i) => (i === 0 ? companies.length - 1 : i - 1));
  const next = () => setActiveIdx((i) => (i === companies.length - 1 ? 0 : i + 1));

  // Short taglines for display
  const shortTaglines: Record<string, string> = {
    Aberfeld: 'AFM-licensed asset management',
    'Easy Finance': 'AI-powered bookkeeping',
    Reflectum: 'Cross-border B2B mediation',
    'Your Lapland': 'Arctic luxury hospitality',
    'Alpine Hotel Reich': 'Swiss Alpine hospitality',
    'Swiss Virtual Offices': 'Corporate services & domicile',
    'Stellar Capital': 'Pharma & life science investment',
    'Smart Partners': 'Saudi real estate & trading',
    'Belmonte Capital': 'Luxembourg legal & tax advisory',
    'OpenGPU Network': 'Decentralized AI compute',
    NativelyAI: 'AI developer tools & incubation',
  };

  return (
    <div className="group relative overflow-hidden rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-all duration-500 h-full flex flex-col">
      {/* 3D Scene — background */}
      <div className="absolute top-3 right-3 w-24 h-24 md:w-28 md:h-28 opacity-50 md:opacity-70 pointer-events-none">
        <TerritoryScene3D territory={territory} />
      </div>

      {/* Header — territory name + flag */}
      <div className="relative z-10 p-5 pb-3">
        <div className="flex items-center gap-2.5 mb-1">
          <Flag3D country={territory} />
          <h3 className="font-heading text-xl font-bold text-white tracking-tight">
            {territory}
          </h3>
        </div>
        <p className="text-white/40 text-xs tracking-wider uppercase">
          {companies.length} {companies.length === 1 ? 'Company' : 'Companies'}
        </p>
      </div>

      {/* Company content */}
      <div className="relative z-10 px-5 flex-1 flex flex-col justify-center min-h-[100px]">
        {/* Company name + industry */}
        <p className="font-heading text-lg font-bold text-brand-beige transition-all duration-300">
          {company.name}
        </p>
        <p className="text-white/50 text-xs mt-1 leading-snug max-w-[70%]">
          {shortTaglines[company.name] || company.description}
        </p>
        <span className="inline-block mt-2 text-[10px] text-brand-blue/60 uppercase tracking-wider font-medium">
          {company.industry}
        </span>
      </div>

      {/* Navigation — bottom bar */}
      <div className="relative z-10 px-5 pb-4 pt-2 flex items-center justify-between border-t border-white/[0.06]">
        {/* Prev / Next */}
        <div className="flex items-center gap-1">
          {multi && (
            <button
              type="button"
              onClick={prev}
              aria-label="Previous company"
              className="cursor-pointer p-1.5 rounded-full text-white/30 hover:text-white/70 hover:bg-white/10 transition-all duration-200"
            >
              <ChevronLeft size={16} />
            </button>
          )}

          {/* Dot indicators */}
          <div className="flex items-center gap-1.5 px-1">
            {companies.map((c, i) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setActiveIdx(i)}
                aria-label={`Show ${c.name}`}
                className={`
                  cursor-pointer rounded-full transition-all duration-300
                  ${i === activeIdx ? 'bg-brand-blue w-4 h-1.5' : 'bg-white/20 w-1.5 h-1.5 hover:bg-white/40'}
                `}
              />
            ))}
          </div>

          {multi && (
            <button
              type="button"
              onClick={next}
              aria-label="Next company"
              className="cursor-pointer p-1.5 rounded-full text-white/30 hover:text-white/70 hover:bg-white/10 transition-all duration-200"
            >
              <ChevronRight size={16} />
            </button>
          )}
        </div>

        {/* Index counter */}
        {multi && (
          <span className="text-[10px] text-white/20 font-mono tracking-wider">
            {activeIdx + 1}/{companies.length}
          </span>
        )}
      </div>

      {/* Hover shine overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 glare-shine rounded-xl" />
    </div>
  );
}