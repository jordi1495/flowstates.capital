// =========================================================================
// Ambient cursor glow (follows mouse on each pillar)
// =========================================================================
export default function CursorGlow({
  x,
  y,
  visible,
}: {
  x: number;
  y: number;
  visible: boolean;
}) {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300 rounded-2xl overflow-hidden"
      style={{ opacity: visible ? 1 : 0 }}
    >
      <div
        className="absolute w-32 h-32 rounded-full"
        style={{
          left: `calc(50% + ${x * 30}px - 64px)`,
          top: `calc(50% + ${y * 30}px - 64px)`,
          background:
            'radial-gradient(circle, rgba(22,42,34,0.12) 0%, transparent 70%)',
          transition: 'left 0.1s ease-out, top 0.1s ease-out',
        }}
      />
    </div>
  );
}
