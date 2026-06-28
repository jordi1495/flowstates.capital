import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';

interface CTAButtonProps {
  to?: string;
  href?: string;
  children: React.ReactNode;
  variant?: 'primary' | 'outline' | 'ghost';
  className?: string;
  onClick?: () => void;
  icon?: boolean;
}

export default function CTAButton({
  to,
  href,
  children,
  variant = 'primary',
  className = '',
  onClick,
  icon = true,
}: CTAButtonProps) {
  const base =
    'group relative inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-xl font-bold text-xs tracking-widest uppercase transition-all duration-300 cursor-pointer overflow-hidden';

  const variants = {
    primary:
      'bg-brand-beige text-brand-green shadow-lg shadow-brand-beige/15 hover:shadow-xl hover:shadow-brand-beige/25 hover:bg-white hover:-translate-y-1 active:shadow-[0_0_35px_10px] active:shadow-brand-beige/50 active:scale-[0.97] active:brightness-110',
    outline:
      'border border-brand-beige/40 text-brand-beige hover:border-brand-beige hover:bg-brand-beige hover:text-brand-green hover:shadow-lg hover:shadow-brand-beige/10 hover:-translate-y-1 active:shadow-[0_0_25px_6px] active:shadow-brand-beige/30 active:scale-[0.97]',
    ghost:
      'text-brand-blue hover:text-white hover:bg-white/10',
  };

  const iconStyle = 'size-4 transition-all duration-300 group-hover:translate-x-1 group-hover:scale-110';

  const content = (
    <>
      <span>{children}</span>
      {icon && <FiArrowRight className={iconStyle} />}
    </>
  );

  const classes = `${base} ${variants[variant]} ${className}`;

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
        {content}
      </a>
    );
  }

  if (to) {
    return (
      <Link to={to} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button onClick={onClick} className={classes}>
      {content}
    </button>
  );
}