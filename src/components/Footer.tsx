import { Link } from 'react-router-dom';
import { navigation } from '../data/siteContent';

// ── Inline LinkedIn SVG (replaces react-icons/fa6) ──
function LinkedInIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="bg-brand-green text-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Brand + copyright */}
          <div className="flex items-center gap-3">
            <Link to="/" className="font-heading text-base font-bold">
              Flowstate<span className="text-brand-blue"> Capital</span>
            </Link>
            <span className="text-white/20 text-[10px]">|</span>
            <p className="text-white/40 text-[10px]">
              &copy; {new Date().getFullYear()}
            </p>
          </div>

          {/* Social */}
          <div className="flex items-center gap-3">
            <a
              href={navigation.social[0].url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-7 h-7 flex items-center justify-center rounded-md bg-white/10 hover:bg-white/20 text-white/60 hover:text-white transition-all duration-200 cursor-pointer"
              aria-label="LinkedIn"
            >
              <LinkedInIcon />
            </a>
            <span className="text-white/20 text-[10px]">|</span>
            <Link
              to="/contact"
              className="text-white/40 hover:text-white text-[10px] font-medium uppercase tracking-wider transition-colors duration-200"
            >
              Contact
            </Link>
          </div>
        </div>

        {/* Legal links */}
        <div className="flex justify-center gap-4 mt-4 pt-3 border-t border-white/10">
          {navigation.legal.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="text-white/30 hover:text-white/60 text-[9px] uppercase tracking-wider transition-colors duration-200"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}