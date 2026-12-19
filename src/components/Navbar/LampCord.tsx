'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface LampCordProps {
  theme: 'dark' | 'light';
  onToggle: (origin?: { x: number; y: number }) => void;
  tugSignal?: number;
  baseLength?: number;
}

const PULL_THRESHOLD = 22;

export default function LampCord({
  theme,
  onToggle,
  tugSignal = 0,
  baseLength = 48,
}: LampCordProps) {
  const [pullOffset, setPullOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const bulbRef = useRef<HTMLButtonElement>(null);
  const isFirstRender = useRef(true);

  const getBulbCenter = useCallback(() => {
    const rect = bulbRef.current?.getBoundingClientRect();
    if (!rect) return undefined;
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
  }, []);

  const playTugAndToggle = useCallback(() => {
    setPullOffset({ x: 0, y: PULL_THRESHOLD });
    setTimeout(() => {
      onToggle(getBulbCenter());
      setPullOffset({ x: 0, y: -4 });
      setTimeout(() => setPullOffset({ x: 0, y: 0 }), 140);
    }, 110);
  }, [getBulbCenter, onToggle]);

  const playTugRef = useRef(playTugAndToggle);
  useEffect(() => {
    playTugRef.current = playTugAndToggle;
  }, [playTugAndToggle]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (tugSignal > 0) {
      playTugRef.current();
    }
  }, [tugSignal]);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = Math.max(-18, Math.min(18, (e.clientX - dragStartRef.current.x) * 0.45));
    const dy = Math.max(-4, Math.min(34, e.clientY - dragStartRef.current.y));
    setPullOffset({ x: dx, y: dy });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    const isTap = Math.abs(pullOffset.y) < 5 && Math.abs(pullOffset.x) < 5;
    const isPastThreshold = pullOffset.y >= PULL_THRESHOLD;
    dragStartRef.current = null;

    if (isTap) {
      playTugAndToggle();
    } else if (isPastThreshold) {
      onToggle({ x: e.clientX, y: e.clientY });
      setPullOffset({ x: 0, y: -4 });
      setTimeout(() => setPullOffset({ x: 0, y: 0 }), 140);
    } else {
      setPullOffset({ x: 0, y: 0 });
    }
  };

  const isPastThreshold = pullOffset.y >= PULL_THRESHOLD;
  const totalCordY = baseLength + pullOffset.y;

  return (
    <div
      className="pointer-events-none absolute top-full right-3 z-50 flex flex-col items-center"
      style={{ width: '28px' }}
    >
      <svg
        width="28"
        height={Math.max(12, totalCordY)}
        viewBox={`0 0 28 ${Math.max(12, totalCordY)}`}
        className="block overflow-visible"
      >
        <line
          x1="14"
          y1="0"
          x2={14 + pullOffset.x}
          y2={totalCordY + 2}
          stroke="currentColor"
          strokeWidth="1.25"
          className={`${isPastThreshold ? 'text-accent' : 'text-text-muted'} ${isDragging ? '' : 'transition-all duration-200 ease-out'
            }`}
        />
      </svg>
      <button
        ref={bulbRef}
        type="button"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        aria-label="Pull lamp cord to toggle theme"
        title="Pull or click to toggle theme [T]"
        style={{
          transform: `translate(${pullOffset.x}px, 0px)`,
          touchAction: 'none',
        }}
        className={`pointer-events-auto relative -mt-px flex h-4 w-3 cursor-grab items-center justify-center rounded-b-full border active:cursor-grabbing ${isDragging ? '' : 'transition-transform duration-200 ease-out'
          } ${isPastThreshold
            ? 'border-accent bg-bg-boot shadow-[0_0_14px_rgba(34,197,94,0.9)]'
            : 'border-accent bg-bg-boot shadow-[0_0_10px_rgba(34,197,94,0.65)]'
          }`}
      >
        <span className="bg-accent h-1.5 w-1 rounded-full shadow-[0_0_6px_#22c55e]" />
      </button>
    </div>
  );
}
