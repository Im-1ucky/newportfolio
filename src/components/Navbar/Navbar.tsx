'use client';

import { useCallback, useEffect, useState } from 'react';
import { profile } from '@/data/portfolio';
import LampCord from '@/components/Navbar/LampCord';
import KeySheetModal from '@/components/Navbar/KeySheetModal';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

export interface NavSection {
  id: string;
  numeral: string;
  label: string;
  keyHint: string;
}

export const NAV_SECTIONS: NavSection[] = [
  { id: 'hero', numeral: 'I', label: 'Hero', keyHint: '1' },
  { id: 'about', numeral: 'II', label: 'About', keyHint: '2' },
  { id: 'skills', numeral: 'III', label: 'Skills', keyHint: '3' },
  { id: 'projects', numeral: 'IV', label: 'Projects', keyHint: '4' },
  { id: 'experience', numeral: 'V', label: 'Experience', keyHint: '5' },
  { id: 'contact', numeral: 'VI', label: 'Contact', keyHint: '6' },
];

type ThemeMode = 'dark' | 'light';

export default function Navbar() {
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [keysModalOpen, setKeysModalOpen] = useState(false);
  const [tugSignal, setTugSignal] = useState(0);
  const router = useRouter();
  const pathname = usePathname();
  const isResumePage = pathname?.startsWith('/resume') ?? false;
  const terminalUser = profile.terminal?.user ?? 'lucky@dev';
  const terminalPath = profile.terminal?.path ?? '~/portfolio';

  // Sync saved theme on mount
  useEffect(() => {
    const saved = localStorage.getItem('portfolio-theme') as ThemeMode | null;
    const initial: ThemeMode = saved === 'light' ? 'light' : 'dark';
    setTheme(initial);
    document.documentElement.setAttribute('data-theme', initial);
  }, []);

  // Circular bulb spread toggle using View Transitions API
  const toggleThemeWithSpread = useCallback(
    (origin?: { x: number; y: number }) => {
      const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';

      const x = origin?.x ?? window.innerWidth - 48;
      const y = origin?.y ?? 96;

      const applyTheme = () => {
        setTheme(nextTheme);
        document.documentElement.setAttribute('data-theme', nextTheme);
        localStorage.setItem('portfolio-theme', nextTheme);
      };

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const docWithTransition = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      };

      if (!docWithTransition.startViewTransition || prefersReduced) {
        applyTheme();
        return;
      }

      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const transition = docWithTransition.startViewTransition(() => {
        applyTheme();
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 900,
              easing: 'cubic-bezier(0.25, 1, 0.35, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        })
        .catch(() => { });
    },
    [theme]
  );

  // Trigger a quick spring tug + theme toggle (used for clicks & 't' shortcut)
  const triggerCordTug = useCallback(() => {
    setTugSignal((n) => n + 1);
  }, []);

  // Navigate smoothly to a section
  const jumpToSection = useCallback(
    (id: string) => {
      setActiveSection(id);
      setSidebarOpen(false);
      if (pathname !== '/') {
        router.push(id === 'hero' ? '/' : `/#${id}`);
        return;
      }
      if (id === 'hero') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [pathname, router]
  );

  // Track active section on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY < 120) {
        setActiveSection('hero');
        return;
      }
      const offset = window.innerHeight * 0.32;
      for (let i = NAV_SECTIONS.length - 1; i >= 0; i--) {
        const sec = document.getElementById(NAV_SECTIONS[i].id);
        if (sec && sec.getBoundingClientRect().top <= offset) {
          setActiveSection(NAV_SECTIONS[i].id);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when mobile sidebar is open
  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [sidebarOpen]);

  // Global keyboard-driven navigation (1-6, j/k, Enter, Esc, t, r, ?)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        if (keysModalOpen) {
          setKeysModalOpen(false);
          return;
        }
        if (sidebarOpen) {
          setSidebarOpen(false);
          return;
        }
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
        return;
      }

      if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

      const sectionMatch = NAV_SECTIONS.find((s) => s.keyHint === e.key);
      if (sectionMatch) {
        e.preventDefault();
        setKeysModalOpen(false);
        jumpToSection(sectionMatch.id);
        return;
      }

      if (e.key === '?') {
        e.preventDefault();
        setKeysModalOpen((prev) => !prev);
        return;
      }

      if (e.key.toLowerCase() === 't') {
        e.preventDefault();
        triggerCordTug();
        return;
      }

      if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        router.push('/resume');
        return;
      }

      if (e.key === 'j' || e.key === 'k') {
        const items = Array.from(
          document.querySelectorAll<HTMLElement>('[data-nav-item]')
        );
        if (!items.length) return;
        e.preventDefault();
        const currentIdx = items.findIndex((el) => el === document.activeElement);
        const nextIdx =
          e.key === 'j'
            ? currentIdx < items.length - 1
              ? currentIdx + 1
              : 0
            : currentIdx > 0
              ? currentIdx - 1
              : items.length - 1;
        const nextEl = items[nextIdx];
        nextEl.focus({ preventScroll: true });
        nextEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [jumpToSection, keysModalOpen, router, sidebarOpen, triggerCordTug]);

  return (
    <>
      <header className="border-bg-surface bg-bg-boot/95 text-text-muted sticky top-0 z-40 w-full border-b font-mono backdrop-blur-xs">
        <nav
          aria-label="Primary"
          className="flex h-12 w-full items-center justify-between gap-2 px-3 sm:px-6"
        >
          {/* Left: Mobile Sidebar Toggle + Brand Path */}
          <div className="flex items-center gap-2.5 whitespace-nowrap">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation sidebar"
              className="border-bg-surface text-text-primary hover:border-text-muted inline-flex h-7 w-7 cursor-pointer items-center justify-center border text-sm transition-colors lg:hidden"
            >
              ≡
            </button>

            <button
              type="button"
              onClick={() => jumpToSection('hero')}
              className="text-text-primary hover:text-accent flex cursor-pointer items-center gap-1.5 text-sm font-semibold transition-colors sm:text-[15px]"
            >
              <span className="text-accent font-bold">&gt;_</span>
              <span className="hidden sm:inline">
                {terminalUser}:{terminalPath}
              </span>
              <span className="sm:hidden">{terminalUser}</span>
            </button>
          </div>

          {/* Center (Desktop): Inline Roman Numeral + Section Title */}
          <ul className="hidden items-center gap-1 lg:flex xl:gap-2">
            {NAV_SECTIONS.map((sec) => {
              const isActive = !isResumePage && activeSection === sec.id;
              return (
                <li key={sec.id}>
                  <button
                    type="button"
                    onClick={() => jumpToSection(sec.id)}
                    className={`cursor-pointer px-2.5 py-1.5 text-[15px] font-bold transition-colors ${isActive
                      ? 'border-accent text-accent border-b-2'
                      : 'text-text-primary hover:text-accent'
                      }`}
                  >
                    <span>[{sec.numeral}]</span> <span>{sec.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Right Cluster: Resume -> Keys -> Light/Dark + Hanging Lamp Pull-Cord */}
          <div className="flex items-center gap-2 whitespace-nowrap sm:gap-2.5">
            {/* 1. Resume */}
            <Link
              href="/resume"
              className={`inline-flex items-center gap-1 border px-3 py-1 text-xs font-semibold transition-colors sm:text-sm ${isResumePage
                ? 'border-accent text-accent'
                : 'border-bg-surface text-text-primary hover:border-accent hover:text-accent'
                }`}
            >
              <span>[Resume]</span>
            </Link>

            {/* 2. Keys (Desktop only) */}
            <button
              type="button"
              onClick={() => setKeysModalOpen((prev) => !prev)}
              aria-label="Keyboard shortcuts"
              className="border-bg-surface text-text-primary hover:border-accent hover:text-accent hidden cursor-pointer items-center gap-1 border px-2.5 py-1 text-sm font-semibold transition-colors md:inline-flex"
            >
              <span className="text-accent">[?]</span>
              <span>Keys</span>
            </button>

            {/* 3. Current Theme Readout + Interactive Hanging Lamp Pull-Cord */}
            <div className="relative flex items-center">
              <button
                type="button"
                onClick={triggerCordTug}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                className="border-bg-surface text-text-primary hover:border-accent hover:text-accent inline-flex cursor-pointer items-center gap-1.5 border px-3 py-1 text-xs font-semibold transition-colors sm:text-sm"
              >
                <span className="bg-accent inline-block h-1.5 w-1.5 rounded-full" />
                <span>{theme === 'dark' ? 'DARK' : 'LIGHT'}</span>
              </button>

              <LampCord
                theme={theme}
                onToggle={toggleThemeWithSpread}
                tugSignal={tugSignal}
                baseLength={48}
              />
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile Slide-Out Sidebar Drawer (< lg) */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          {/* Backdrop */}
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
          />

          {/* Drawer Panel */}
          <aside className="border-bg-surface bg-bg-boot text-text-primary relative z-10 flex h-full w-64 flex-col justify-between border-r p-4 font-mono">
            <div>
              <div className="border-bg-surface flex items-center justify-between border-b pb-3">
                <span className="text-sm font-semibold sm:text-[15px]">
                  <span className="text-accent font-bold">&gt;_</span> {terminalPath}
                </span>
              </div>

              <ul className="mt-4 flex flex-col gap-1.5">
                {NAV_SECTIONS.map((sec) => {
                  const isActive = !isResumePage && activeSection === sec.id;
                  return (
                    <li key={sec.id}>
                      <button
                        type="button"
                        onClick={() => jumpToSection(sec.id)}
                        className={`flex w-full cursor-pointer items-center px-2.5 py-2 text-left text-[15px] font-bold transition-colors ${isActive
                          ? 'border-accent text-accent border-l-2'
                          : 'text-text-primary hover:text-accent'
                          }`}
                      >
                        <span>
                          [{sec.numeral}] {sec.label}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="pt-3">
              <Link
                href="/resume"
                onClick={() => setSidebarOpen(false)}
                className={`flex w-full items-center justify-center border px-3 py-2 text-sm font-semibold transition-colors ${isResumePage
                  ? 'border-accent text-accent'
                  : 'border-bg-surface text-text-primary hover:border-accent hover:text-accent'
                  }`}
              >
                Resume / CV
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Desktop Keyboard Shortcuts Cheat-Sheet Modal */}
      <KeySheetModal open={keysModalOpen} onClose={() => setKeysModalOpen(false)} />
    </>
  );
}
