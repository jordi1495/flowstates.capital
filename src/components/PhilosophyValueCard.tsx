import { useState } from 'react';
import ScrollReveal from './ScrollReveal';

// =============================================================================
// House palette — direct hex values
// =============================================================================
const GREEN = '#162A22';
const BEIGE = '#E8E1D6';
const BLUE = '#B8C8D8';
const BLACK = '#111111';
const WHITE = '#FFFFFF';

interface PhilosophyValueCardProps {
  title: string;
  description: string;
  index: number;
  featured?: boolean;
}

// =============================================================================
// 3D SVG Icons — Isometric style, house palette
// Light source: top-left. Each face uses a distinct gradient for depth.
// =============================================================================

// ─── Integrity: 3D Roman Pillars ─────────────────────────────────────
// A classical Roman colonnade with 3 fluted columns, Ionic capitals,
// an entablature with pediment, and stepped base.
function IntegrityIcon() {
  return (
    <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="int-left" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={GREEN} stopOpacity="0.50" />
          <stop offset="100%" stopColor={GREEN} stopOpacity="0.25" />
        </linearGradient>
        <linearGradient id="int-right" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={BEIGE} stopOpacity="0.30" />
          <stop offset="100%" stopColor={BEIGE} stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id="int-cap" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={GREEN} stopOpacity="0.50" />
          <stop offset="100%" stopColor={GREEN} stopOpacity="0.65" />
        </linearGradient>
        <linearGradient id="int-top" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={GREEN} stopOpacity="0.50" />
          <stop offset="100%" stopColor={GREEN} stopOpacity="0.10" />
        </linearGradient>
        <linearGradient id="int-ped" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={GREEN} stopOpacity="0.55" />
          <stop offset="100%" stopColor={GREEN} stopOpacity="0.30" />
        </linearGradient>
        <linearGradient id="int-ped-br" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={GREEN} stopOpacity="0.35" />
          <stop offset="100%" stopColor={GREEN} stopOpacity="0.50" />
        </linearGradient>
        <filter id="int-shadow">
          <feGaussianBlur stdDeviation="1.5" />
        </filter>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="40" cy="73" rx="32" ry="3" fill={GREEN} opacity="0.08" filter="url(#int-shadow)" />

      {/* ── Pediment (triangular roof top) ── */}
      {/* Left face */}
      <polygon points="6,12 40,3 40,12" fill="url(#int-ped)" stroke={GREEN} strokeWidth="0.6" />
      {/* Right face */}
      <polygon points="40,3 74,12 40,12" fill="url(#int-ped-br)" stroke={GREEN} strokeWidth="0.6" />
      {/* Pediment base line */}
      <line x1="6" y1="12" x2="74" y2="12" stroke={GREEN} strokeWidth="0.8" />
      {/* Tympanum circle */}
      <circle cx="40" cy="9" r="3" fill={BEIGE} fillOpacity="0.12" stroke={GREEN} strokeWidth="0.3" strokeOpacity="0.2" />

      {/* ── Entablature (horizontal beam) ── */}
      {/* Top face (extrusion) */}
      <path d="M6 12 L10 10 L70 10 L74 12 Z" fill="url(#int-top)" stroke={GREEN} strokeWidth="0.4" />
      {/* Front face */}
      <rect x="6" y="12" width="68" height="8" rx="0.3" fill="url(#int-cap)" stroke={GREEN} strokeWidth="0.7" />
      {/* Detail lines */}
      <line x1="6" y1="16" x2="74" y2="16" stroke={GREEN} strokeWidth="0.3" opacity="0.25" />
      <line x1="6" y1="19" x2="74" y2="19" stroke={GREEN} strokeWidth="0.3" opacity="0.15" />

      {/* ── Column 1 (left, x=18) ── */}
      {/* Capital */}
      <rect x="10" y="20" width="16" height="6" rx="0.5" fill="url(#int-cap)" stroke={GREEN} strokeWidth="0.5" />
      {/* Capital top face */}
      <path d="M10 20 L14 18 L22 18 L26 20 Z" fill="url(#int-top)" />
      {/* Volute scrolls */}
      <circle cx="12" cy="23" r="2" fill={BEIGE} opacity="0.2" />
      <circle cx="24" cy="23" r="2" fill={BEIGE} opacity="0.15" />
      {/* Shaft left (shadow) */}
      <rect x="13" y="26" width="5" height="35" fill="url(#int-left)" stroke={GREEN} strokeWidth="0.5" />
      {/* Shaft right (lit) */}
      <rect x="18" y="26" width="5" height="35" fill="url(#int-right)" stroke={GREEN} strokeWidth="0.5" />
      {/* Fluting */}
      <line x1="14.5" y1="26" x2="14.5" y2="61" stroke={GREEN} strokeWidth="0.3" opacity="0.15" />
      <line x1="16" y1="26" x2="16" y2="61" stroke={GREEN} strokeWidth="0.3" opacity="0.12" />
      <line x1="19.5" y1="26" x2="19.5" y2="61" stroke={GREEN} strokeWidth="0.3" opacity="0.10" />
      {/* Base */}
      <rect x="11" y="61" width="14" height="3" rx="0.3" fill="url(#int-cap)" stroke={GREEN} strokeWidth="0.5" />
      <rect x="12" y="64" width="12" height="2" rx="0.2" fill={GREEN} opacity="0.15" stroke={GREEN} strokeWidth="0.4" />

      {/* ── Column 2 (center, x=40 — taller) ── */}
      {/* Capital */}
      <rect x="31" y="18" width="18" height="6" rx="0.5" fill="url(#int-cap)" stroke={GREEN} strokeWidth="0.6" />
      {/* Capital top face */}
      <path d="M31 18 L36 16 L44 16 L49 18 Z" fill="url(#int-top)" />
      {/* Volute scrolls */}
      <circle cx="33" cy="21" r="2.5" fill={BEIGE} opacity="0.25" />
      <circle cx="47" cy="21" r="2.5" fill={BEIGE} opacity="0.18" />
      {/* Shaft left (shadow) */}
      <rect x="35" y="24" width="5" height="37" fill="url(#int-left)" stroke={GREEN} strokeWidth="0.6" />
      {/* Shaft right (lit) */}
      <rect x="40" y="24" width="5" height="37" fill="url(#int-right)" stroke={GREEN} strokeWidth="0.6" />
      {/* Fluting */}
      <line x1="36.5" y1="24" x2="36.5" y2="61" stroke={GREEN} strokeWidth="0.3" opacity="0.18" />
      <line x1="38" y1="24" x2="38" y2="61" stroke={GREEN} strokeWidth="0.3" opacity="0.15" />
      <line x1="42" y1="24" x2="42" y2="61" stroke={GREEN} strokeWidth="0.3" opacity="0.12" />
      <line x1="43.5" y1="24" x2="43.5" y2="61" stroke={GREEN} strokeWidth="0.3" opacity="0.10" />
      {/* Base */}
      <rect x="32" y="61" width="16" height="3" rx="0.3" fill="url(#int-cap)" stroke={GREEN} strokeWidth="0.6" />
      <rect x="33" y="64" width="14" height="2" rx="0.2" fill={GREEN} opacity="0.15" stroke={GREEN} strokeWidth="0.4" />

      {/* ── Column 3 (right, x=62) ── */}
      {/* Capital */}
      <rect x="54" y="20" width="16" height="6" rx="0.5" fill="url(#int-cap)" stroke={GREEN} strokeWidth="0.5" />
      {/* Capital top face */}
      <path d="M54 20 L58 18 L66 18 L70 20 Z" fill="url(#int-top)" />
      {/* Volute scrolls */}
      <circle cx="56" cy="23" r="2" fill={BEIGE} opacity="0.2" />
      <circle cx="68" cy="23" r="2" fill={BEIGE} opacity="0.15" />
      {/* Shaft left (shadow) */}
      <rect x="57" y="26" width="5" height="35" fill="url(#int-left)" stroke={GREEN} strokeWidth="0.5" />
      {/* Shaft right (lit) */}
      <rect x="62" y="26" width="5" height="35" fill="url(#int-right)" stroke={GREEN} strokeWidth="0.5" />
      {/* Fluting */}
      <line x1="58.5" y1="26" x2="58.5" y2="61" stroke={GREEN} strokeWidth="0.3" opacity="0.15" />
      <line x1="60" y1="26" x2="60" y2="61" stroke={GREEN} strokeWidth="0.3" opacity="0.12" />
      <line x1="63.5" y1="26" x2="63.5" y2="61" stroke={GREEN} strokeWidth="0.3" opacity="0.10" />
      {/* Base */}
      <rect x="55" y="61" width="14" height="3" rx="0.3" fill="url(#int-cap)" stroke={GREEN} strokeWidth="0.5" />
      <rect x="56" y="64" width="12" height="2" rx="0.2" fill={GREEN} opacity="0.15" stroke={GREEN} strokeWidth="0.4" />

      {/* ── Steps (crepidoma) ── */}
      <rect x="8" y="66" width="64" height="2" rx="0.2" fill={GREEN} opacity="0.10" stroke={GREEN} strokeWidth="0.3" />
      <rect x="10" y="68" width="60" height="2" rx="0.2" fill={GREEN} opacity="0.07" stroke={GREEN} strokeWidth="0.3" />
    </svg>
  );
}
// ─── Partnership: 3D Interlocking Blocks ──────────────────────────────────
// Two L-shaped 3D extrusions (green + blue) that interlock at center.
function PartnershipIcon() {
  return (
    <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        {/* Green block faces */}
        <linearGradient id="pa-g-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={GREEN} stopOpacity="0.35" />
          <stop offset="100%" stopColor={GREEN} stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="pa-g-top" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={GREEN} stopOpacity="0.50" />
          <stop offset="100%" stopColor={GREEN} stopOpacity="0.20" />
        </linearGradient>
        <linearGradient id="pa-g-side" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={GREEN} stopOpacity="0.60" />
          <stop offset="100%" stopColor={GREEN} stopOpacity="0.45" />
        </linearGradient>
        {/* Blue block faces */}
        <linearGradient id="pa-b-front" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={BLUE} stopOpacity="0.45" />
          <stop offset="100%" stopColor={BLUE} stopOpacity="0.25" />
        </linearGradient>
        <linearGradient id="pa-b-top" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={BLUE} stopOpacity="0.55" />
          <stop offset="100%" stopColor={BLUE} stopOpacity="0.20" />
        </linearGradient>
        <linearGradient id="pa-b-side" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={BLUE} stopOpacity="0.60" />
          <stop offset="100%" stopColor={BLUE} stopOpacity="0.35" />
        </linearGradient>
        <filter id="pa-shadow">
          <feDropShadow dx="0" dy="1" stdDeviation="1.5" floodColor={GREEN} floodOpacity="0.12" />
        </filter>
      </defs>

      {/* === Green Block (left bracket) === */}
      {/* Vertical bar — front face */}
      <path d="M16 24 L16 64 L34 64 L34 50 L22 50 L22 24 Z" fill="url(#pa-g-front)" stroke={GREEN} strokeWidth="0.7" filter="url(#pa-shadow)" />
      {/* Vertical bar — top face (extrusion) */}
      <path d="M16 24 L22 24 L22 18 L16 18 Z" fill="url(#pa-g-top)" stroke={GREEN} strokeWidth="0.5" />
      {/* Vertical bar — right side face */}
      <path d="M34 50 L40 50 L40 44 L34 44 Z" fill="url(#pa-g-side)" stroke={GREEN} strokeWidth="0.5" />
      {/* Horizontal bar — front face */}
      <path d="M22 50 L22 64 L40 64 L40 50 Z" fill="url(#pa-g-front)" stroke={GREEN} strokeWidth="0.7" />
      {/* Horizontal bar — top face */}
      <path d="M22 50 L28 50 L28 44 L22 44 Z" fill="url(#pa-g-top)" stroke={GREEN} strokeWidth="0.5" />

      {/* === Blue Block (right bracket, inverted) === */}
      {/* Vertical bar — front face */}
      <path d="M64 56 L64 16 L46 16 L46 30 L58 30 L58 56 Z" fill="url(#pa-b-front)" stroke={BLUE} strokeWidth="0.7" filter="url(#pa-shadow)" />
      {/* Vertical bar — top face */}
      <path d="M64 16 L58 16 L58 10 L64 10 Z" fill="url(#pa-b-top)" stroke={BLUE} strokeWidth="0.5" />
      {/* Vertical bar — left side face */}
      <path d="M46 30 L40 30 L40 36 L46 36 Z" fill="url(#pa-b-side)" stroke={BLUE} strokeWidth="0.5" />
      {/* Horizontal bar — front face */}
      <path d="M58 30 L58 16 L40 16 L40 30 Z" fill="url(#pa-b-front)" stroke={BLUE} strokeWidth="0.7" />
      {/* Horizontal bar — top face */}
      <path d="M58 30 L52 30 L52 36 L58 36 Z" fill="url(#pa-b-top)" stroke={BLUE} strokeWidth="0.5" />

      {/* Center connection point — where they interlock */}
      <circle cx="40" cy="40" r="3" fill={BEIGE} opacity="0.6" />
      <circle cx="40" cy="40" r="1.5" fill={GREEN} />
    </svg>
  );
}

// ─── Resilience: 3D Stone Arch Bridge ────────────────────────────────
// A classical Roman stone arch bridge with two arched openings,
// 3D depth, voussoirs, and roadway.
function ResilienceIcon() {
  return (
    <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="res-left" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={GREEN} stopOpacity="0.50" />
          <stop offset="100%" stopColor={GREEN} stopOpacity="0.30" />
        </linearGradient>
        <linearGradient id="res-right" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={BEIGE} stopOpacity="0.35" />
          <stop offset="100%" stopColor={BEIGE} stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id="res-arch" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={GREEN} stopOpacity="0.55" />
          <stop offset="100%" stopColor={GREEN} stopOpacity="0.35" />
        </linearGradient>
        <linearGradient id="res-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={BLUE} stopOpacity="0.15" />
          <stop offset="100%" stopColor={BLUE} stopOpacity="0.05" />
        </linearGradient>
        <filter id="res-shadow">
          <feGaussianBlur stdDeviation="1.5" />
        </filter>
      </defs>

      {/* Water / ground reflection */}
      <ellipse cx="40" cy="72" rx="34" ry="4" fill={GREEN} opacity="0.06" filter="url(#res-shadow)" />

      {/* ── Bridge side face (showing 3D depth/thickness) ── */}
      <path
        d="M2 38 L2 44 L78 44 L78 38 Z"
        fill={GREEN} opacity="0.08"
      />

      {/* ── Left Abutment (pillar) — front face ── */}
      {/* Left face (shadow) */}
      <rect x="4" y="28" width="12" height="36" rx="1" fill="url(#res-left)" stroke={GREEN} strokeWidth="0.6" />
      {/* Right face (lit) — partial to show 3D */}
      <rect x="10" y="28" width="6" height="36" rx="0.5" fill="url(#res-right)" stroke={GREEN} strokeWidth="0.4" />

      {/* ── Right Abutment (pillar) ── */}
      {/* Left face */}
      <rect x="64" y="28" width="12" height="36" rx="1" fill="url(#res-left)" stroke={GREEN} strokeWidth="0.6" />
      {/* Right face */}
      <rect x="70" y="28" width="6" height="36" rx="0.5" fill="url(#res-right)" stroke={GREEN} strokeWidth="0.4" />

      {/* ── Central Arch ── */}
      {/* Arch stonework (front face) — thick arch ring */}
      <path
        d="M16 64 Q16 36 40 32 Q64 36 64 64"
        fill="none" stroke="url(#res-arch)" strokeWidth="7" strokeLinecap="round"
      />
      {/* Arch inner opening (cutout) */}
      <path
        d="M20 64 Q20 42 40 38 Q60 42 60 64"
        fill={WHITE} opacity="0.85"
      />
      {/* Shadow inside the arch */}
      <path
        d="M21 64 Q21 43 40 39 Q59 43 59 64"
        fill={GREEN} opacity="0.06"
      />

      {/* Arch keystone (top center of arch) */}
      <rect x="36" y="28" width="8" height="6" rx="0.5" fill={GREEN} opacity="0.40" stroke={GREEN} strokeWidth="0.4" />
      {/* Keystone top face */}
      <path d="M36 28 L38 26 L42 26 L44 28 Z" fill={GREEN} opacity="0.20" />

      {/* Voussoir (stone) lines radiating from arch */}
      <line x1="18" y1="52" x2="14" y2="48" stroke={GREEN} strokeWidth="0.3" opacity="0.20" />
      <line x1="20" y1="42" x2="17" y2="38" stroke={GREEN} strokeWidth="0.3" opacity="0.18" />
      <line x1="27" y1="35" x2="25" y2="31" stroke={GREEN} strokeWidth="0.3" opacity="0.16" />
      <line x1="62" y1="52" x2="66" y2="48" stroke={GREEN} strokeWidth="0.3" opacity="0.20" />
      <line x1="60" y1="42" x2="63" y2="38" stroke={GREEN} strokeWidth="0.3" opacity="0.18" />
      <line x1="53" y1="35" x2="55" y2="31" stroke={GREEN} strokeWidth="0.3" opacity="0.16" />

      {/* ── Spandrel wall (above arch, between abutments) ── */}
      {/* Left spandrel */}
      <rect x="16" y="28" width="20" height="6" rx="0.3" fill={GREEN} opacity="0.12" stroke={GREEN} strokeWidth="0.3" />
      {/* Right spandrel */}
      <rect x="44" y="28" width="20" height="6" rx="0.3" fill={GREEN} opacity="0.12" stroke={GREEN} strokeWidth="0.3" />

      {/* Horizontal stone course lines on spandrel */}
      <line x1="16" y1="30" x2="36" y2="30" stroke={GREEN} strokeWidth="0.3" opacity="0.15" />
      <line x1="44" y1="30" x2="64" y2="30" stroke={GREEN} strokeWidth="0.3" opacity="0.15" />

      {/* ── Roadway / Deck ── */}
      {/* Deck top face (extrusion/depth) */}
      <rect x="4" y="22" width="72" height="6" rx="0.5" fill="url(#res-arch)" stroke={GREEN} strokeWidth="0.5" />
      {/* Deck roadway surface (darker strip in middle) */}
      <rect x="4" y="23.5" width="72" height="3" fill={GREEN} opacity="0.10" />

      {/* ── Parapet / Railing ── */}
      {/* Base rail */}
      <rect x="4" y="20" width="72" height="2" rx="0.2" fill={GREEN} opacity="0.20" />
      {/* Top rail */}
      <rect x="4" y="16" width="72" height="1.5" rx="0.2" fill={GREEN} opacity="0.25" />
      {/* Vertical posts */}
      {[6,12,20,28,36,44,52,60,68,74].map((x) => (
        <rect key={x} x={x} y="16" width="1.2" height="6" rx="0.1" fill={GREEN} opacity="0.18" />
      ))}

      {/* ── Water (bottom) ── */}
      <rect x="2" y="68" width="76" height="8" rx="1" fill="url(#res-water)" />
      {/* Water ripple lines */}
      <line x1="10" y1="70" x2="30" y2="70" stroke={BLUE} strokeWidth="0.4" opacity="0.20" />
      <line x1="40" y1="72" x2="65" y2="72" stroke={BLUE} strokeWidth="0.4" opacity="0.15" />
      <line x1="20" y1="74" x2="50" y2="74" stroke={BLUE} strokeWidth="0.3" opacity="0.12" />
    </svg>
  );
}
// ─── Momentum / Flowstate: Luxury Celestial Orrery ────────────────────
// A polished planetary system with orbiting bodies — movement as elegance.
function MomentumIcon() {
  return (
    <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        {/* Planet — polished gemstone gradient */}
        <radialGradient id="pl-body" cx="32%" cy="30%" r="68%">
          <stop offset="0%" stopColor={BEIGE} />
          <stop offset="22%" stopColor={BEIGE} stopOpacity="0.55" />
          <stop offset="45%" stopColor={GREEN} />
          <stop offset="78%" stopColor="#0D1A14" />
          <stop offset="100%" stopColor={BLACK} />
        </radialGradient>

        {/* Atmosphere glow */}
        <radialGradient id="pl-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={GREEN} stopOpacity="0.28" />
          <stop offset="50%" stopColor={GREEN} stopOpacity="0.06" />
          <stop offset="100%" stopColor={GREEN} stopOpacity="0" />
        </radialGradient>

        {/* Orbit gradients — thin, tapering lines */}
        <linearGradient id="orb-a" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={GREEN} stopOpacity="0.08" />
          <stop offset="20%" stopColor={GREEN} stopOpacity="0.32" />
          <stop offset="50%" stopColor={GREEN} stopOpacity="0.38" />
          <stop offset="80%" stopColor={GREEN} stopOpacity="0.32" />
          <stop offset="100%" stopColor={GREEN} stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id="orb-b" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={GREEN} stopOpacity="0.06" />
          <stop offset="30%" stopColor={GREEN} stopOpacity="0.25" />
          <stop offset="70%" stopColor={GREEN} stopOpacity="0.25" />
          <stop offset="100%" stopColor={GREEN} stopOpacity="0.06" />
        </linearGradient>

        {/* Filters */}
        <filter id="pl-shadow">
          <feDropShadow dx="0" dy="1" stdDeviation="2" floodColor={GREEN} floodOpacity="0.18" />
        </filter>
        <filter id="glow-soft">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter id="glow-bloom">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      <style>{`
        @keyframes orbA {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes orbB {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(-360deg); }
        }
        @keyframes orbC {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes breathe {
          0%, 100% { transform: scale(1); opacity: 0.25; }
          50% { transform: scale(1.18); opacity: 0.45; }
        }
        @keyframes ringGlide {
          0% { stroke-dashoffset: 0; }
          100% { stroke-dashoffset: -40; }
        }
        .o-a { transform-origin: 40px 40px; animation: orbA 14s linear infinite; }
        .o-b { transform-origin: 40px 40px; animation: orbB 9s linear infinite; }
        .o-c { transform-origin: 40px 40px; animation: orbC 5s linear infinite; }
        .br { transform-origin: 40px 40px; animation: breathe 4s ease-in-out infinite; }
        .rg { animation: ringGlide 2s linear infinite; }
      `}</style>

      {/* ── Background atmosphere ── */}
      <ellipse cx="40" cy="40" rx="34" ry="14" fill="url(#pl-glow)" className="br" filter="url(#glow-bloom)" />
      <circle cx="40" cy="40" r="16" fill="url(#pl-glow)" filter="url(#glow-soft)" />

      {/* ── Orbit A — outer, wide, clockwise ── */}
      <g transform="rotate(18, 40, 40)">
        <ellipse cx="40" cy="40" rx="30" ry="11" stroke="url(#orb-a)" strokeWidth="1.2" fill="none" />
        <ellipse cx="40" cy="40" rx="30" ry="11" stroke={GREEN} strokeWidth="5" fill="none" opacity="0.035" filter="url(#glow-soft)" />
        {/* Orbiting body — pearl */}
        <g className="o-a">
          <circle cx="70" cy="40" r="2.5" fill={BEIGE} filter="url(#pl-shadow)" />
          <circle cx="69" cy="39" r="0.7" fill={WHITE} opacity="0.35" />
          <circle cx="70" cy="40" r="4.5" fill={BEIGE} opacity="0.10" filter="url(#glow-soft)" />
        </g>
      </g>

      {/* ── Orbit B — mid, steeper counter-rotation ── */}
      <g transform="rotate(-22, 40, 40)">
        <ellipse cx="40" cy="40" rx="25" ry="14" stroke="url(#orb-b)" strokeWidth="0.9" fill="none" />
        <ellipse cx="40" cy="40" rx="25" ry="14" stroke={GREEN} strokeWidth="4" fill="none" opacity="0.025" filter="url(#glow-soft)" />
        {/* Orbiting body — emerald */}
        <g className="o-b">
          <circle cx="65" cy="40" r="2" fill={GREEN} filter="url(#pl-shadow)" />
          <circle cx="64" cy="39" r="0.5" fill={BEIGE} opacity="0.30" />
          <circle cx="65" cy="40" r="3.5" fill={GREEN} opacity="0.07" filter="url(#glow-soft)" />
        </g>
        {/* Second orbiting body — sapphire, opposite side */}
        <g className="o-b" style={{ animationDelay: '-4.5s' }}>
          <circle cx="65" cy="40" r="1.3" fill={BLUE} filter="url(#pl-shadow)" />
          <circle cx="64.5" cy="39.5" r="0.4" fill={WHITE} opacity="0.25" />
        </g>
      </g>

      {/* ── Orbit C — inner, tight ── */}
      <g transform="rotate(8, 40, 40)">
        <ellipse cx="40" cy="40" rx="17" ry="7" stroke={GREEN} strokeWidth="0.7" fill="none" opacity="0.30" />
        {/* Orbiting body — micro pearl */}
        <g className="o-c">
          <circle cx="57" cy="40" r="1.2" fill={BEIGE} />
          <circle cx="56.5" cy="39.5" r="0.4" fill={WHITE} opacity="0.30" />
        </g>
      </g>

      {/* ── Central Planet ── */}
      <g filter="url(#pl-shadow)">
        {/* Body */}
        <circle cx="40" cy="40" r="9.5" fill="url(#pl-body)" />

        {/* Crescent highlight (polished stone) */}
        <path
          d="M 33 34 A 7.5 7.5 0 0 1 39 31"
          stroke={BEIGE} strokeWidth="0.5" opacity="0.22" fill="none"
          strokeLinecap="round"
        />

        {/* Specular highlight dot */}
        <circle cx="35" cy="33.5" r="1" fill={WHITE} opacity="0.12" />

        {/* Planet ring — delicate, Saturn-like */}
        <ellipse cx="40" cy="40" rx="14" ry="3.8" stroke={BEIGE} strokeWidth="0.5" fill="none" opacity="0.10" />
        <ellipse cx="40" cy="40" rx="13" ry="2.8" stroke={BEIGE} strokeWidth="0.3" fill="none" opacity="0.06" />

        {/* Top edge rim highlight */}
        <path
          d="M 31 37 A 9.5 9.5 0 0 1 49 37"
          stroke={BEIGE} strokeWidth="0.4" opacity="0.08" fill="none"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
// ─── Precision: 3D Compass / Target ───────────────────────────────────────
// Concentric rings with beveled 3D edges and raised center.
function PrecisionIcon() {
  return (
    <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="pre-outer-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={GREEN} stopOpacity="0.30" />
          <stop offset="100%" stopColor={GREEN} stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id="pre-inner-ring" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={BLUE} stopOpacity="0.30" />
          <stop offset="100%" stopColor={BLUE} stopOpacity="0.10" />
        </linearGradient>
        <linearGradient id="pre-center" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={GREEN} stopOpacity="0.50" />
          <stop offset="100%" stopColor={GREEN} stopOpacity="0.20" />
        </linearGradient>
        <filter id="pre-shadow">
          <feDropShadow dx="0" dy="1" stdDeviation="1.5" floodColor={GREEN} floodOpacity="0.10" />
        </filter>
      </defs>

      {/* Outer ring — 3D bevel: offset shadow ring */}
      <circle cx="40" cy="40" r="33" fill={GREEN} opacity="0.04" filter="url(#pre-shadow)" />
      {/* Outer ring — top surface */}
      <circle cx="40" cy="40" r="32" fill="url(#pre-outer-ring)" stroke={GREEN} strokeWidth="0.8" />

      {/* Middle divider ring */}
      <circle cx="40" cy="40" r="22" stroke={GREEN} strokeWidth="0.5" opacity="0.25" />

      {/* Inner ring — raised surface */}
      <circle cx="40" cy="40" r="13" fill="url(#pre-inner-ring)" stroke={BLUE} strokeWidth="0.8" />

      {/* Inner ring — bevel highlight (top-left arc) */}
      <path d="M34 31 A13 13 0 0 1 46 31" stroke={BEIGE} strokeWidth="0.6" opacity="0.4" fill="none" />

      {/* Crosshair lines */}
      <line x1="40" y1="7" x2="40" y2="73" stroke={GREEN} strokeWidth="0.6" opacity="0.15" />
      <line x1="7" y1="40" x2="73" y2="40" stroke={GREEN} strokeWidth="0.6" opacity="0.15" />

      {/* 4 cardinal tick marks */}
      {[0, 90, 180, 270].map((a) => {
        const r = (a * Math.PI) / 180;
        const x1 = 40 + 28 * Math.cos(r);
        const y1 = 40 + 28 * Math.sin(r);
        const x2 = 40 + 32 * Math.cos(r);
        const y2 = 40 + 32 * Math.sin(r);
        return (
          <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} stroke={GREEN} strokeWidth="1.5" />
        );
      })}

      {/* 4 intercardinal tick marks (shorter) */}
      {[45, 135, 225, 315].map((a) => {
        const r = (a * Math.PI) / 180;
        const x1 = 40 + 29 * Math.cos(r);
        const y1 = 40 + 29 * Math.sin(r);
        const x2 = 40 + 32 * Math.cos(r);
        const y2 = 40 + 32 * Math.sin(r);
        return (
          <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} stroke={GREEN} strokeWidth="0.7" opacity="0.4" />
        );
      })}

      {/* Raised center dot */}
      <circle cx="40" cy="40" r="4" fill="url(#pre-center)" stroke={GREEN} strokeWidth="0.6" />
      <circle cx="40" cy="40" r="2" fill={BEIGE} opacity="0.7" />
    </svg>
  );
}

// =============================================================================
// Icon registry
// =============================================================================

const iconMap: Record<string, React.FC> = {
  integrity: IntegrityIcon,
  partnership: PartnershipIcon,
  resilience: ResilienceIcon,
  momentum: MomentumIcon,
  precision: PrecisionIcon,
};

// =============================================================================
// Main Component
// =============================================================================

export default function PhilosophyValueCard({
  title,
  description,
  index,
  featured = false,
}: PhilosophyValueCardProps) {
  const [hovered, setHovered] = useState(false);
  const IconComponent = iconMap[title.toLowerCase()] || IconComponentFallback;

  return (
    <ScrollReveal delay={index * 100}>
      <div
        className={`group cursor-default transition-all duration-400 ease-out ${
          featured ? 'xl:-mt-8' : ''
        }`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div
          className={`
            relative overflow-hidden rounded-2xl
            bg-white border transition-all duration-400 ease-out
            ${
              featured
                ? 'border-brand-beige/60 shadow-lg shadow-brand-green/8'
                : 'border-transparent shadow-sm'
            }
            ${
              hovered
                ? 'scale-[1.03] shadow-xl shadow-brand-green/10 -translate-y-1'
                : 'scale-100'
            }
          `}
        >
          {/* Hover glow */}
          <div
            className={`
              absolute inset-0 bg-gradient-to-br from-brand-green/5 via-transparent to-brand-beige/5
              transition-opacity duration-400
              ${hovered ? 'opacity-100' : 'opacity-0'}
            `}
          />

          <div className="relative p-6 lg:p-8">
            {/* Icon */}
            <div
              className={`
                mx-auto mb-5 transition-all duration-400 ease-out
                ${featured ? 'w-24 h-24' : 'w-20 h-20'}
                ${hovered ? 'scale-105' : 'scale-100'}
              `}
            >
              <IconComponent />
            </div>

            {/* Title */}
            <h3
              className={`
                font-heading font-bold text-brand-green text-center
                transition-all duration-400 ease-out
                ${featured ? 'text-2xl' : 'text-xl'}
                ${hovered ? 'mb-3' : 'mb-2'}
              `}
            >
              {title}
            </h3>
            {/* Description — revealed on hover */}
            <div
              className={`
                overflow-hidden transition-all duration-400 ease-out
                ${hovered ? 'max-h-48 opacity-100' : 'max-h-0 opacity-0'}
              `}
            >
              <p className="text-sm text-brand-black/70 leading-relaxed text-center">
                {description}
              </p>
            </div>
          </div>
        </div>
      </div>
    </ScrollReveal>
  );
}

// Safety fallback
function IconComponentFallback() {
  return (
    <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40" cy="40" r="30" stroke={GREEN} strokeWidth="1.5" fill={`${GREEN}08`} />
      <circle cx="40" cy="40" r="4" fill={GREEN} />
    </svg>
  );
}
