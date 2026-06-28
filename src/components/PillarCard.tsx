import { servicePillars } from '../data/siteContent';
import {
  Coins,
  Globe,
  Scale,
  Rocket,
  Target,
} from 'lucide-react';
import MarbleOverlay from './MarbleOverlay';
import CursorGlow from './CursorGlow';
import RomanPillarScene from './RomanPillarScene';

// =========================================================================
// Icon mapping
// =========================================================================
const pillarIcons = [Coins, Globe, Scale, Rocket, Target];

// =========================================================================
// Individual pillar component — True Roman Column
// =========================================================================
export default function PillarCard({
  pillar,
  index,
  isActive,
  mouseX,
  mouseY,
  onMouseMove,
  onMouseLeave,
  onMouseEnter,
  hovered,
}: {
  pillar: (typeof servicePillars)[0];
  index: number;
  isActive: boolean;
  mouseX: number;
  mouseY: number;
  onMouseMove: (e: React.MouseEvent<HTMLDivElement>) => void;
  onMouseLeave: () => void;
  onMouseEnter: () => void;
  hovered: boolean;
}) {
  const romanNumerals = ['I', 'II', 'III', 'IV', 'V'];
  const roman = romanNumerals[index];
  const IconComp = pillarIcons[index];

  // 3D tilt transform (for the card itself, not the SVG scene)
  const rotateX = mouseY * -8;
  const rotateY = mouseX * 6;
  const translateZ = isActive ? 25 : 0;

  return (
    <div
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      onMouseEnter={onMouseEnter}
      className="group relative cursor-default h-full"
      style={{ perspective: '1000px' }}
    >
      {/* Column outer container */}
      <div
        className="relative h-full rounded-2xl overflow-hidden transition-all duration-700 ease-out flex flex-col"
        style={{
          background:
            'linear-gradient(180deg, #ffffff 0%, #f8f7f4 40%, #f0eee9 70%, #e8e4dd 100%)',
          transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(${translateZ}px) scale(${isActive ? 1.02 : 1})`,
          transformStyle: 'preserve-3d',
          boxShadow: isActive
            ? '0 30px 60px -15px rgba(22,42,34,0.3), 0 0 0 1px rgba(184,200,216,0.2), inset 0 1px 0 rgba(255,255,255,0.7)'
            : '0 8px 25px -8px rgba(0,0,0,0.08), 0 0 0 1px rgba(22,42,34,0.06), inset 0 1px 0 rgba(255,255,255,0.7)',
          border: isActive
            ? '1px solid rgba(184,200,216,0.25)'
            : '1px solid rgba(22,42,34,0.06)',
        }}
      >
        {/* Marble texture */}
        <MarbleOverlay />

        {/* Cursor glow */}
        <CursorGlow x={mouseX} y={mouseY} visible={hovered} />

        {/* ─── COLUMN CAPITAL (top ornate section) ─── */}
        <div className="relative px-4 pt-5 pb-3 flex-shrink-0">
          {/* Roman numeral ruler */}
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="flex-1 max-w-[40px]">
              <div className="h-px bg-gradient-to-r from-transparent via-brand-green/20 to-transparent" />
            </div>
            <span
              className={`text-[10px] font-bold tracking-[0.25em] transition-all duration-500 ${
                isActive
                  ? 'text-brand-green'
                  : 'text-brand-green/60 group-hover:text-brand-green'
              }`}
              style={{ fontFamily: 'serif', fontStyle: 'italic' }}
            >
              {roman}
            </span>
            <div className="flex-1 max-w-[40px]">
              <div className="h-px bg-gradient-to-r from-transparent via-brand-green/20 to-transparent" />
            </div>
          </div>

          {/* ─── SVG SCENE — self-animating 3D imagery ─── */}
          <div
            className="w-full aspect-[4/3] mb-4 pillar-scene-3d"
            style={{
              transform: `translateZ(${isActive ? 10 : 0}px)`,
            }}
          >
            <RomanPillarScene index={index} />
          </div>
          <div
            className={`w-14 h-14 mx-auto rounded-full flex items-center justify-center transition-all duration-500 ${
              isActive
                ? 'bg-white shadow-lg shadow-brand-green/20 scale-110 ring-2 ring-brand-green/20'
                : 'bg-white/80 group-hover:bg-white group-hover:scale-110 ring-1 ring-brand-green/15 group-hover:ring-brand-green/30'
            }`}
          >
            <IconComp
              className={`w-7 h-7 transition-all duration-500 text-brand-green ${
                isActive ? 'drop-shadow-md' : ''
              }`}
            />
          </div>

          {/* Title */}
          <h3
            className={`font-heading text-base font-bold text-center mt-3 transition-all duration-500 ${
              isActive ? 'text-brand-green' : 'text-brand-green/85 group-hover:text-brand-green'
            }`}
          >
            {pillar.title}
          </h3>
        </div>

        {/* ─── COLUMN SHAFT (fluted body with description) — fills remaining space ─── */}
        <div className="relative px-5 pb-5 flex-1 flex flex-col justify-center">
          {/* Fluting lines decoration */}
          <div className="flex justify-center gap-1.5 mb-3">
            {[0, 1, 2, 3, 4, 5].map(i => (
              <div
                key={i}
                className={`w-2.5 h-px transition-all duration-500 ${
                  isActive
                    ? 'bg-brand-green/25'
                    : 'bg-brand-green/8 group-hover:bg-brand-green/15'
                }`}
              />
            ))}
          </div>
          <p className="text-sm text-brand-green/80 leading-relaxed text-center">
            {pillar.description}
          </p>
        </div>

        {/* ─── COLUMN BASE (stepped platform) — fixed at bottom ─── */}
        <div className="relative flex-shrink-0">
          {/* Main base tier */}
          <div
            className={`h-3 w-full transition-all duration-500`}
            style={{
              background: isActive
                ? 'linear-gradient(90deg, #162A22 0%, #162A22 50%, #162A22 100%)'
                : 'linear-gradient(90deg, rgba(22,42,34,0.12) 0%, rgba(22,42,34,0.08) 50%, rgba(22,42,34,0.12) 100%)',
            }}
          />
          {/* Second tier */}
          <div
            className={`h-2 w-[90%] mx-auto rounded-b-lg transition-all duration-500`}
            style={{
              background: isActive
                ? 'linear-gradient(90deg, rgba(22,42,34,0.25), rgba(22,42,34,0.15), rgba(22,42,34,0.25))'
                : 'linear-gradient(90deg, rgba(22,42,34,0.06), rgba(22,42,34,0.04), rgba(22,42,34,0.06))',
            }}
          />
          {/* Third tier */}
          <div
            className={`h-1 w-[80%] mx-auto rounded-b-lg transition-all duration-500 ${
              isActive ? 'bg-white/20' : 'bg-white/10'
            }`}
          />
        </div>
      </div>
    </div>
  );
}
