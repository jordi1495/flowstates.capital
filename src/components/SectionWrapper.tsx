import { type ReactNode } from 'react';
import ScrollReveal from './ScrollReveal';

interface SectionWrapperProps {
  children: ReactNode;
  className?: string;
  dark?: boolean;
  id?: string;
  containerClass?: string;
  delay?: number;
}

export default function SectionWrapper({
  children,
  className = '',
  dark = false,
  id,
  containerClass = '',
  delay = 0,
}: SectionWrapperProps) {
  return (
    <section
      id={id}
      className={`py-16 lg:py-24 ${dark ? 'bg-brand-green text-white' : 'bg-brand-beige text-brand-black'} ${className}`}
    >
      <ScrollReveal delay={delay}>
        <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${containerClass}`}>
          {children}
        </div>
      </ScrollReveal>
    </section>
  );
}