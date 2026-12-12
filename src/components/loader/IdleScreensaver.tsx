'use client';

import { useEffect, useRef, useState } from 'react';

const COLORS = ['#22c55e', '#f4f4f5', '#38bdf8', '#f59e0b', '#a855f7'];

function formatMMSS(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, '0');
  const secs = (totalSeconds % 60).toString().padStart(2, '0');
  return `${mins}:${secs}`;
}

export default function IdleScreensaver({
  forceOpen = false,
  onClose,
}: {
  forceOpen?: boolean;
  onClose?: () => void;
}) {
  const [isMobile, setIsMobile] = useState(true);

  useEffect(() => {
    const checkMobile = () => {
      const smallScreen = window.innerWidth < 768;
      const touchOnly =
        window.matchMedia('(pointer: coarse)').matches && window.innerWidth < 1024;
      setIsMobile(smallScreen || touchOnly);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (isMobile) return null;

  return <DesktopIdleScreensaver forceOpen={forceOpen} onClose={onClose} />;
}

function DesktopIdleScreensaver({
  forceOpen = false,
  onClose,
}: {
  forceOpen?: boolean;
  onClose?: () => void;
}) {
  const [active, setActive] = useState(false);
  const [colorIdx, setColorIdx] = useState(0);
  const [wastedSeconds, setWastedSeconds] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);

  // Sync manual trigger from footer if used
  useEffect(() => {
    if (forceOpen) setActive(true);
  }, [forceOpen]);

  // Idle timer (45 seconds of no interaction)
  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;

    const resetIdle = () => {
      if (active && !forceOpen) {
        setActive(false);
        setWastedSeconds(0);
        onClose?.();
      }
      clearTimeout(timeout);
      timeout = setTimeout(() => setActive(true), 45000);
    };

    const events = ['mousemove', 'keydown', 'scroll', 'touchstart', 'click'];
    events.forEach((ev) => window.addEventListener(ev, resetIdle, { passive: true }));
    timeout = setTimeout(() => setActive(true), 45000);

    return () => {
      clearTimeout(timeout);
      events.forEach((ev) => window.removeEventListener(ev, resetIdle));
    };
  }, [active, forceOpen, onClose]);

  // Count seconds spent watching the idle screen (visible once >= 30s)
  useEffect(() => {
    if (!active) {
      setWastedSeconds(0);
      return;
    }

    const interval = setInterval(() => {
      setWastedSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [active]);

  // Bouncing animation loop
  useEffect(() => {
    if (!active) return;

    let x = 60;
    let y = 60;
    let vx = 1.7;
    let vy = 1.4;
    let frameId: number;

    const animate = () => {
      const el = boxRef.current;
      if (el) {
        const maxX = window.innerWidth - el.offsetWidth;
        const maxY = window.innerHeight - el.offsetHeight;

        x += vx;
        y += vy;

        let bounced = false;
        if (x <= 0 || x >= maxX) {
          vx = -vx;
          x = Math.max(0, Math.min(x, maxX));
          bounced = true;
        }
        if (y <= 0 || y >= maxY) {
          vy = -vy;
          y = Math.max(0, Math.min(y, maxY));
          bounced = true;
        }

        if (bounced) {
          setColorIdx((prev) => (prev + 1) % COLORS.length);
        }

        el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [active]);

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      onClick={() => {
        setActive(false);
        setWastedSeconds(0);
        onClose?.();
      }}
      className="fixed inset-0 z-40 cursor-pointer bg-black/85 backdrop-blur-xs"
    >
      <div
        ref={boxRef}
        style={{ color: COLORS[colorIdx], borderColor: COLORS[colorIdx] }}
        className="inline-flex flex-col items-center rounded-lg border-2 px-5 py-3 font-mono shadow-lg transition-colors duration-200"
      >
        <span className="text-lg font-bold tracking-wider sm:text-2xl">
          &lt;LUCKY_DEV/&gt;
        </span>
        <span className="mt-0.5 text-[11px] font-extrabold tracking-widest opacity-90 uppercase">
          IDLE_MODE | CLICK TO RESUME
        </span>
        {/* Change this value for wasted seconds to appear earlier*/}
        {wastedSeconds >= 10 && (
          <span className="mt-1 text-[10px] font-bold tracking-wider opacity-85 uppercase">
            TIME WASTED WATCHING THIS: {formatMMSS(wastedSeconds)}
          </span>
        )}
      </div>
    </div>
  );
}
