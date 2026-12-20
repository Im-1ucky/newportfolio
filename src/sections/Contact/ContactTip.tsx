'use client';

interface ContactTipProps {
  visible: boolean;
  text: string;
  x?: number;
  y?: number;
}

export default function ContactTip({ visible, text, x, y }: ContactTipProps) {
  if (!visible) return null;

  const isCursor = x !== undefined && y !== undefined;

  return (
    <div
      className={
        isCursor
          ? 'pointer-events-none fixed z-[10000] select-none whitespace-nowrap rounded-lg border border-text-muted/25 bg-bg-surface px-4 py-2 font-mono text-xs font-medium text-text-primary shadow-xl'
          : 'pointer-events-none fixed left-1/2 top-10 z-[1000] -translate-x-1/2 whitespace-nowrap rounded-lg border border-text-muted/25 bg-bg-surface px-4 py-2.5 font-mono text-sm text-text-primary shadow-xl'
      }
      style={isCursor ? { left: x + 18, top: y + 18 } : undefined}
    >
      {text}
    </div>
  );
}
