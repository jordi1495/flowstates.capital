interface SectionTitleProps {
  label?: string;
  title: string;
  subtitle?: string;
  light?: boolean;
  align?: 'left' | 'center';
  className?: string;
}

export default function SectionTitle({
  label,
  title,
  subtitle,
  light = false,
  align = 'center',
  className = '',
}: SectionTitleProps) {
  return (
    <div
      className={`max-w-3xl ${align === 'center' ? 'mx-auto text-center' : ''} mb-12 lg:mb-16 ${className}`}
    >
      {label && (
        <span
          className={`inline-block text-xs font-bold uppercase tracking-[0.2em] mb-3 ${
            light ? 'text-brand-blue' : 'text-brand-green/60'
          }`}
        >
          {label}
        </span>
      )}
      <h2
        className={`font-heading text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight ${
          light ? 'text-white' : 'text-brand-green'
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-4 text-base lg:text-lg leading-relaxed max-w-2xl ${
            align === 'center' ? 'mx-auto' : ''
          } ${light ? 'text-white/70' : 'text-brand-black/70'}`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}