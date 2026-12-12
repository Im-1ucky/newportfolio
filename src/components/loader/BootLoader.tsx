'use client';

import { useEffect, useRef, useState } from 'react';
import { useProgress } from '@react-three/drei';

const HEADLINE_TEXT = 'Initializing portfolio...';

const BOOT_STEPS = [
  'Booting...',
  'Creating environment...',
  'Preparing Home...',
  'Loading About Me...',
  'Compiling Skills...',
  'Building Projects...',
  'Creating Experience...',
  'Initializing Activities...',
  'Connecting contact endpoints...',
  'System ready!',
];

const BUILD_ID = process.env.NEXT_PUBLIC_BUILD_ID || 'dev';
const STORAGE_KEY = 'lucky_boot_build_id';

function shouldSkipBoot(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (localStorage.getItem(STORAGE_KEY) !== BUILD_ID) return false;

    const scripts = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    const fetchedOverNetwork = scripts.some(
      (r) =>
        r.initiatorType === 'script' &&
        r.name.includes('/_next/static/') &&
        r.transferSize > 0
    );
    return !fetchedOverNetwork;
  } catch {
    return false;
  }
}

interface LoggedStep {
  text: string;
  timestamp: string;
}

export default function BootLoader() {
  const { progress: threeProgress, active: threeActive } = useProgress();
  const [typedHeadline, setTypedHeadline] = useState('');
  const [typingDone, setTypingDone] = useState(false);
  const [displayProgress, setDisplayProgress] = useState(0);
  const [loggedSteps, setLoggedSteps] = useState<LoggedStep[]>([]);
  const [fade, setFade] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [assetsReady, setAssetsReady] = useState(false);
  const [barWidth, setBarWidth] = useState(40);

  const barContainerRef = useRef<HTMLDivElement>(null);
  const bootStartRef = useRef<number | null>(null);
  const loggedCountRef = useRef(0);
  const progressRef = useRef(0);
  const realCapRef = useRef(100);

  useEffect(() => {
    const realThreePct = threeActive ? threeProgress : 100;
    const fontPct = assetsReady ? 100 : 80;
    realCapRef.current = Math.min(realThreePct, fontPct);
  }, [threeProgress, threeActive, assetsReady]);

  useEffect(() => {
    const updateWidth = () => {
      if (!barContainerRef.current) return;
      const width = barContainerRef.current.offsetWidth;
      setBarWidth(Math.max(18, Math.floor((width - 22) / 9.6)));
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise<void>((resolve) => {
        if (document.readyState === 'complete') resolve();
        else window.addEventListener('load', () => resolve(), { once: true });
      }),
    ]).then(() => {
      if (mounted) setAssetsReady(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Phase 1: Skip if same build & cached, otherwise typewriter headline before progress bar starts
  useEffect(() => {
    if (shouldSkipBoot()) {
      setDismissed(true);
      return;
    }

    let charIdx = 0;
    const typeInterval = setInterval(() => {
      charIdx += 1;
      setTypedHeadline(HEADLINE_TEXT.slice(0, charIdx));

      if (charIdx >= HEADLINE_TEXT.length) {
        clearInterval(typeInterval);
        setTimeout(() => {
          bootStartRef.current = performance.now();
          setTypingDone(true);
        }, 180);
      }
    }, 22);

    return () => clearInterval(typeInterval);
  }, []);

  // Phase 2: Staggered random-chunk progress & dynamic kernel timestamps
  useEffect(() => {
    if (!typingDone || dismissed) return;

    const startTime = bootStartRef.current ?? performance.now();
    let timeoutId: ReturnType<typeof setTimeout>;
    let cancelled = false;

    const stepBurst = () => {
      if (cancelled) return;

      const jump = Math.floor(Math.random() * 13) + 5;
      const cap = realCapRef.current;
      const nextPct = Math.min(100, cap, progressRef.current + jump);

      progressRef.current = nextPct;
      setDisplayProgress(nextPct);

      const elapsedSec = (Math.max(0, performance.now() - startTime) / 1000).toFixed(6);
      const targetStepCount =
        nextPct >= 100
          ? BOOT_STEPS.length
          : Math.min(
            BOOT_STEPS.length - 1,
            Math.floor((nextPct / 100) * BOOT_STEPS.length) + 1
          );

      if (targetStepCount > loggedCountRef.current) {
        setLoggedSteps((prev) => {
          const next = [...prev];
          while (next.length < targetStepCount) {
            next.push({
              text: BOOT_STEPS[next.length],
              timestamp: elapsedSec,
            });
          }
          return next;
        });
        loggedCountRef.current = targetStepCount;
      }

      if (nextPct < 100) {
        const nextDelay = Math.floor(Math.random() * 130) + 65;
        timeoutId = setTimeout(stepBurst, nextDelay);
      } else {
        try {
          localStorage.setItem(STORAGE_KEY, BUILD_ID);
        } catch { }
        // Hold "System ready!" with blinking block cursor for 500ms before fading out
        setTimeout(() => setFade(true), 750);
        setTimeout(() => setDismissed(true), 1150);
      }
    };

    timeoutId = setTimeout(stepBurst, 60);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [typingDone, dismissed]);

  if (dismissed) return null;

  const safeProgress = Math.min(100, Math.max(0, displayProgress));
  const filled = Math.max(0, Math.round((safeProgress / 100) * barWidth));
  const bar = '█'.repeat(filled) + '░'.repeat(Math.max(0, barWidth - filled));
  const isSystemReady = safeProgress >= 100;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 flex flex-col justify-between bg-bg-boot p-6 font-mono text-accent select-none transition-opacity duration-400 sm:p-10 ${fade ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
    >
      <div className="crt-scanlines pointer-events-none fixed inset-0 opacity-60" />

      {/* Top Section: Kernel Header + Typed Headline + Dynamic Timestamp Log */}
      <div className="relative z-10 space-y-6">
        <div className="text-xs tracking-widest text-accent/70 uppercase">
          LUCKY_DEV // I USE ARCH BTW
        </div>

        <h2 className="flex min-h-[2rem] items-center gap-2.5 text-xl font-medium tracking-wide text-accent drop-shadow-[0_0_10px_color-mix(in_srgb,var(--accent-green)_65%,transparent)] sm:min-h-[2.5rem] sm:text-3xl">
          <span>{typedHeadline}</span>
          {!isSystemReady && (
            <span className="inline-block h-6 w-2.5 animate-pulse bg-accent shadow-[0_0_10px_var(--accent-green)]" />
          )}
        </h2>

        {typingDone && (
          <ul className="space-y-2 text-xs sm:text-sm">
            {loggedSteps.map((item, idx) => {
              const isLast = idx === loggedSteps.length - 1;
              return (
                <li
                  key={item.text}
                  className={`flex items-center gap-3 transition-opacity duration-150 ${isLast
                    ? 'font-semibold text-accent-bright drop-shadow-[0_0_6px_color-mix(in_srgb,var(--accent-green)_60%,transparent)]'
                    : 'text-accent/85'
                    }`}
                >
                  <span className="text-accent-bright/65">[{item.timestamp}]</span>
                  <span className="inline-flex items-center">
                    {item.text}
                    {isLast && isSystemReady && (
                      <span className="animate-terminal-blink ml-1.5 inline-block h-4 w-2 bg-accent shadow-[0_0_8px_var(--accent-green)]" />
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Bottom Section: ASCII Block Progress Bar + Status Footer */}
      <div className="relative z-10 space-y-5">
        <div ref={barContainerRef} className="space-y-1.5 text-xs sm:text-sm">
          <div className="flex items-center justify-between text-accent/90">
            <span>Booting system</span>
            <span>{safeProgress.toFixed(0)}%</span>
          </div>
          <div className="overflow-hidden whitespace-nowrap text-accent drop-shadow-[0_0_8px_color-mix(in_srgb,var(--accent-green)_55%,transparent)]">
            [{bar}]
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-accent/20 pt-3 text-[11px] tracking-widest text-accent/70 uppercase">
          <span>SESSION: SECURE</span>
          <span>
            STATUS: {!typingDone ? 'BOOTING' : isSystemReady ? 'READY' : 'INITIALIZING'}
          </span>
        </div>
      </div>
    </div>
  );
}
