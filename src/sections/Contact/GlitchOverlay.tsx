'use client';

interface GlitchOverlayProps {
  intensity: number; // 0 -> 1 -> 0 driven by scroll
}

export default function GlitchOverlay({ intensity }: GlitchOverlayProps) {
  if (intensity <= 0.01) return null;

  // Deterministic pseudo-random offsets from scroll intensity so it scrubs smoothly
  const seed = Math.sin(intensity * 90);
  const shiftA = seed * 18 * intensity;
  const shiftB = Math.cos(intensity * 130) * 24 * intensity;
  const sliceTop = 20 + Math.abs(Math.sin(intensity * 47)) * 55;
  const sliceHeight = 6 + intensity * 14;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
      style={{ opacity: Math.min(intensity * 1.1, 1) }}
    >
      {/* Heavy CRT scanlines */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'repeating-linear-gradient(0deg, transparent 0px, transparent 3px, var(--color-text-primary) 3px, var(--color-text-primary) 4px)',
          opacity: intensity * 0.22,
        }}
      />

      {/* Horizontal tear band 1 */}
      <div
        className="absolute inset-x-0 bg-text-primary"
        style={{
          top: `${sliceTop}%`,
          height: `${sliceHeight}%`,
          opacity: intensity * 0.18,
          transform: `translateX(${shiftA}px)`,
        }}
      />

      {/* Horizontal tear band 2 */}
      <div
        className="absolute inset-x-0 bg-text-primary"
        style={{
          top: `${(sliceTop + 28) % 85}%`,
          height: `${Math.max(4, sliceHeight * 0.45)}%`,
          opacity: intensity * 0.28,
          transform: `translateX(${shiftB}px)`,
        }}
      />

      {/* Brief monochrome invert strobe near the peak */}
      {intensity > 0.72 && (
        <div
          className="absolute inset-0 bg-text-primary"
          style={{
            mixBlendMode: 'difference',
            opacity: (intensity - 0.72) / 0.28,
          }}
        />
      )}
    </div>
  );
}
