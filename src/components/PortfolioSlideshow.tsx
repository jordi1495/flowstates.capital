import { useState, useEffect, useRef } from 'react';
import { portfolioCompanies } from '../data/siteContent';
import ScrollReveal from './ScrollReveal';

const countryFlags: Record<string, string> = {
  Netherlands: '🇳🇱',
  Finland: '🇫🇮',
  Switzerland: '🇨🇭',
  'Saudi Arabia': '🇸🇦',
  Luxembourg: '🇱🇺',
  USA: '🇺🇸',
};

export default function PortfolioSlideshow() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const DURATION = 4000;

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % portfolioCompanies.length);
      setProgress(0);
    }, DURATION);

    progressRef.current = setInterval(() => {
      setProgress((prev) => {
        const next = prev + 100 / (DURATION / 16);
        return next > 100 ? 100 : next;
      });
    }, 16);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (progressRef.current) clearInterval(progressRef.current);
    };
  }, []);

  return (
    <div className="space-y-8">
      {/* Progress bar track */}
      <div className="w-full h-0.5 bg-brand-green/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-brand-green rounded-full transition-none"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Slideshow grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-5">
        {portfolioCompanies.map((company, i) => {
          const isActive = i === activeIndex;

          return (
            <ScrollReveal key={company.name} delay={i * 40}>
              <div
                className={`
                  relative rounded-xl cursor-default overflow-hidden
                  transition-all duration-700 ease-out
                  ${
                    isActive
                      ? 'bg-white shadow-xl scale-[1.04] z-10 ring-2 ring-brand-green/30'
                      : 'bg-white/70 shadow-sm scale-100 opacity-70 grayscale-[0.3] hover:opacity-90 hover:grayscale-0 hover:scale-[1.01]'
                  }
                `}
              >
                {/* Active glow — subtle animated gradient border */}
                {isActive && (
                  <div className="absolute inset-0 rounded-xl pointer-events-none overflow-hidden">
                    <div className="absolute inset-[-2px] rounded-xl bg-gradient-to-br from-brand-green/20 via-brand-blue/20 to-brand-green/20 animate-border-glow-slow" />
                  </div>
                )}

                {/* Card body */}
                <div className="relative p-5 lg:p-6">
                  {/* Header row */}
                  <div className="flex items-start justify-between mb-2">
                    <h3
                      className={`font-heading text-lg lg:text-xl font-bold transition-colors duration-500 ${
                        isActive ? 'text-brand-green' : 'text-brand-green/80'
                      }`}
                    >
                      {company.name}
                    </h3>
                    <span className="text-lg flex-shrink-0 ml-2">
                      {countryFlags[company.country] || '🌐'}
                    </span>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider transition-colors duration-500 ${
                        isActive ? 'text-brand-blue' : 'text-brand-blue/60'
                      }`}
                    >
                      {company.country}
                    </span>
                    <span className="text-[10px] text-brand-black/20">|</span>
                    <span
                      className={`text-[10px] font-medium transition-colors duration-500 ${
                        isActive ? 'text-brand-black/60' : 'text-brand-black/40'
                      }`}
                    >
                      {company.industry}
                    </span>
                  </div>

                  {/* Description */}
                  <div
                    className={`overflow-hidden transition-all duration-700 ease-out ${
                      isActive ? 'max-h-32 opacity-100' : 'max-h-0 opacity-0'
                    }`}
                  >
                    <p className="text-xs leading-relaxed text-brand-black/70 border-t border-brand-green/10 pt-3 mt-1">
                      {company.description}
                    </p>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          );
        })}
      </div>

      {/* Slide indicator dots */}
      <div className="flex justify-center gap-2">
        {portfolioCompanies.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Slide ${i + 1}`}
            onClick={() => {
              setActiveIndex(i);
              setProgress(0);
            }}
            className={`
              rounded-full transition-all duration-500 ease-out cursor-pointer
              ${i === activeIndex ? 'bg-brand-green w-6 h-2' : 'bg-brand-green/20 w-2 h-2 hover:bg-brand-green/40'}
            `}
          />
        ))}
      </div>

      {/* Company name caption */}
      <p className="text-center text-xs text-brand-black/40 font-medium tracking-wider uppercase">
        <span className="text-brand-green font-bold">{activeIndex + 1}</span>
        {' / '}
        {portfolioCompanies.length}
        {' · '}
        {portfolioCompanies[activeIndex].name}
      </p>
    </div>
  );
}
