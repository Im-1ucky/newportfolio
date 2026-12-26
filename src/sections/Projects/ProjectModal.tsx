'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useKeyHandler } from '@/components/KeyboardNav';
import { PROJECTS, Project, ProjectCategory, STATUS_STYLES } from '@/data/projects';
import { assetPath } from '@/lib/path';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
  onSelectProject?: (project: Project) => void;
}

type ModalFilterTab = 'all' | ProjectCategory;

const MODAL_TABS: { key: ModalFilterTab; code: string; label: string }[] = [
  { key: 'all', code: '01', label: 'ALL' },
  { key: 'fullstack', code: '02', label: 'FULL-STACK' },
  { key: 'android', code: '03', label: 'ANDROID' },
  { key: 'systems', code: '04', label: 'SYSTEMS' },
];

export default function ProjectModal({
  project,
  onClose,
  onSelectProject,
}: ProjectModalProps) {
  const [activeProject, setActiveProject] = useState<Project | null>(project);
  const [activeTab, setActiveTab] = useState<ModalFilterTab>('all');
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [navIdx, setNavIdx] = useState(0);
  const [activePane, setActivePane] = useState<'list' | 'gallery'>('list');

  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const visibleProjects = useMemo(() => {
    const list =
      activeTab === 'all'
        ? PROJECTS
        : PROJECTS.filter((p) => p.category === activeTab);
    return [...list].sort(
      (a, b) => (a.priority ?? Infinity) - (b.priority ?? Infinity)
    );
  }, [activeTab]);

  // Sync when parent opens/changes project
  useEffect(() => {
    setActiveProject(project);
    setActiveImageIdx(0);
    setActivePane('list');
    if (project) {
      const idx = visibleProjects.findIndex((p) => p.slug === project.slug);
      setNavIdx(idx >= 0 ? idx : 0);
    }
  }, [project, visibleProjects]);

  const current = activeProject;

  const images = useMemo(() => {
    if (!current) return [];
    if (current.gallery && current.gallery.length > 0) return current.gallery;
    return current.thumbnail ? [current.thumbnail] : [];
  }, [current]);

  const activeImage = images[activeImageIdx] || current?.thumbnail || '';

  const selectProject = (next: Project) => {
    const idx = visibleProjects.findIndex((p) => p.slug === next.slug);
    if (idx >= 0) setNavIdx(idx);
    setActiveProject(next);
    setActiveImageIdx(0);
    onSelectProject?.(next);
  };

  useEffect(() => {
    if (!current) return;
    itemRefs.current[navIdx]?.scrollIntoView({ behavior: 'auto', block: 'nearest' });
  }, [current, navIdx]);

  useEffect(() => {
    if (!current) return;
    thumbRefs.current[activeImageIdx]?.scrollIntoView({
      behavior: 'auto',
      block: 'nearest',
      inline: 'nearest',
    });
  }, [current, activeImageIdx]);

  // Lock body scroll while modal is open
  useEffect(() => {
    if (!current) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [current]);

  useKeyHandler(
    'modal',
    (e) => {
      if (!current) return false;

      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return true;
      }

      const tabIdx = ['1', '2', '3', '4'].indexOf(e.key);
      if (tabIdx !== -1 && MODAL_TABS[tabIdx]) {
        e.preventDefault();
        const nextTab = MODAL_TABS[tabIdx].key;
        setActiveTab(nextTab);
        const nextList = (
          nextTab === 'all'
            ? PROJECTS
            : PROJECTS.filter((p) => p.category === nextTab)
        ).sort((a, b) => (a.priority ?? Infinity) - (b.priority ?? Infinity));
        setNavIdx(0);
        setActivePane('list');
        if (nextList[0]) {
          setActiveProject(nextList[0]);
          setActiveImageIdx(0);
          onSelectProject?.(nextList[0]);
        }
        return true;
      }

      if (e.key === 'l' || e.key === 'ArrowRight') {
        e.preventDefault();
        if (images.length > 0) setActivePane('gallery');
        return true;
      }

      if (e.key === 'h' || e.key === 'ArrowLeft') {
        e.preventDefault();
        setActivePane('list');
        return true;
      }

      if (e.key === 'j' || e.key === 'ArrowDown' || e.key === 'k' || e.key === 'ArrowUp') {
        e.preventDefault();
        const dir = e.key === 'j' || e.key === 'ArrowDown' ? 1 : -1;
        if (activePane === 'list' && visibleProjects.length > 0) {
          const nextIdx = (navIdx + dir + visibleProjects.length) % visibleProjects.length;
          setNavIdx(nextIdx);
          selectProject(visibleProjects[nextIdx]);
        } else if (activePane === 'gallery' && images.length > 0) {
          setActiveImageIdx((prev) => (prev + dir + images.length) % images.length);
        }
        return true;
      }

      if (e.key.toLowerCase() === 'c' && current.links.github) {
        e.preventDefault();
        window.open(current.links.github, '_blank', 'noopener,noreferrer');
        return true;
      }

      if (e.key.toLowerCase() === 'd') {
        const url = current.links.live || current.links.apk || current.links.pr;
        if (url) {
          e.preventDefault();
          window.open(url, '_blank', 'noopener,noreferrer');
          return true;
        }
      }

      return false;
    },
    Boolean(current)
  );

  if (!current) return null;

  const isVideo = /\.(mp4|webm|ogg)$/i.test(activeImage);
  const hasActionLinks = Boolean(
    current.links.live ||
    current.links.github ||
    current.links.docs ||
    current.links.pr ||
    current.links.apk
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      className="fixed inset-0 z-50 flex items-center justify-center p-0 lg:p-5 bg-black/85 backdrop-blur-sm font-mono"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[86vw] lg:max-w-[92vw] 2xl:max-w-[1600px] h-[90dvh] lg:h-[88vh] flex flex-col border border-bg-surface bg-bg-boot text-text-primary shadow-2xl overflow-hidden rounded-md"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-bg-surface bg-bg-primary px-4 py-2.5 text-xs shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-accent font-bold">&gt;_</span>
            <span className="text-text-muted truncate">
              SELECTED PROJECT
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md border border-bg-surface px-2 py-0.5 leading-none text-text-muted hover:text-accent hover:border-accent transition-colors cursor-pointer shrink-0"
          >
            <span className="lg:hidden text-sm">×</span>
          </button>
        </div>

        {/* Category tab bar */}
        <div className="hidden lg:flex items-center gap-6 overflow-x-auto border-b border-bg-surface bg-bg-primary/80 px-4 shrink-0">
          {MODAL_TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setActiveTab(tab.key);
                  setNavIdx(0);
                  setActivePane('list');
                }}
                className={`relative py-3 text-xs font-bold tracking-wider whitespace-nowrap cursor-pointer transition-colors ${isActive
                  ? 'text-text-primary'
                  : 'text-text-muted hover:text-text-primary'
                  }`}
              >
                [ {tab.code}: {tab.label} ]
                {isActive && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-accent" />
                )}
              </button>
            );
          })}
        </div>

        {/* Split body: Left index (desktop) + Right inspector */}
        <div className="flex flex-1 min-h-0 flex-col lg:flex-row overflow-hidden">
          {/* Left pane: Project index */}
          <aside className="hidden lg:flex lg:w-[34%] shrink-0 flex-col border-r border-bg-surface bg-bg-primary/60 min-h-0">
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {visibleProjects.map((item, idx) => {
                const isActive = item.slug === current.slug;
                const isLeftFocused = activePane === 'list';

                return (
                  <button
                    key={item.slug}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => {
                      setActivePane('list');
                      selectProject(item);
                    }}
                    onMouseEnter={() => {
                      if (isLeftFocused) setNavIdx(idx);
                    }}
                    className={`w-full rounded-md text-left px-4 py-4 border transition-colors cursor-pointer ${isActive && isLeftFocused
                      ? 'border-accent bg-accent/10'
                      : isActive
                        ? 'border-text-muted/60 bg-bg-surface/40'
                        : 'border-bg-surface/70 bg-bg-boot/60 hover:border-text-muted/50'
                      }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-sm font-bold truncate ${isActive && isLeftFocused ? 'text-accent' : 'text-text-primary'
                          }`}
                      >
                        {String(idx + 1).padStart(2, '0')} // {item.title}
                      </span>
                      <span className="text-[11px] uppercase tracking-wider text-text-muted shrink-0">
                        [ {item.category} ]
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {item.stack.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-bg-surface bg-bg-surface/50 px-2 py-1 text-xs font-medium text-text-muted"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="border-t border-bg-surface px-4 py-2.5 text-[11px] text-center text-text-muted bg-bg-primary shrink-0">
              <span className="text-accent">[h/l]</span> Pane ·{' '}
              <span className="text-accent">[j/k]</span> Move ·{' '}
              <span className="text-accent">[c]</span> Code ·{' '}
              <span className="text-accent">[d]</span> Demo
            </div>
          </aside>

          {/* Right pane: Terminal inspector */}
          <div className="flex-1 min-w-0 h-full flex flex-col bg-bg-primary/40 overflow-hidden">
            {/* Inspector scroll content */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
              {/* Cover media frame */}
              {activeImage && (
                <div className="rounded-md border border-bg-surface bg-bg-boot overflow-hidden">
                  <div className="aspect-[16/9] max-h-[500px] w-full flex items-center justify-center relative bg-bg-boot">
                    {isVideo ? (
                      <video
                        key={activeImage}
                        src={assetPath(activeImage)}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className={`w-full h-full ${current.category === 'android' ? 'object-contain' : 'object-cover'
                          }`}
                      />
                    ) : (
                      <img
                        src={assetPath(activeImage)}
                        alt={`${current.title} preview`}
                        className={`w-full h-full ${current.category === 'android' ? 'object-contain' : 'object-cover'
                          }`}
                      />
                    )}
                  </div>
                </div>
              )}

              {/* Thumbnail strip */}
              {images.length > 0 && (
                <div className="flex flex-nowrap gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {images.map((img, idx) => {
                    const selected = idx === activeImageIdx;
                    const isRightFocused = activePane === 'gallery';
                    const imgIsVideo = /\.(mp4|webm|ogg)$/i.test(img);
                    return (
                      <button
                        key={`${img}-${idx}`}
                        ref={(el) => {
                          thumbRefs.current[idx] = el;
                        }}
                        type="button"
                        onClick={() => {
                          setActivePane('gallery');
                          setActiveImageIdx(idx);
                        }}
                        className={`w-32 sm:w-40 shrink-0 cursor-pointer group ${selected ? 'opacity-100' : 'opacity-75 hover:opacity-100'
                          }`}
                      >
                        <div
                          className={`aspect-[16/10] w-full rounded-md overflow-hidden border bg-bg-boot ${selected && isRightFocused
                            ? 'border-accent ring-1 ring-accent/40'
                            : selected
                              ? 'border-text-muted/70'
                              : 'border-bg-surface group-hover:border-text-muted'
                            }`}
                        >
                          {imgIsVideo ? (
                            <video
                              src={assetPath(img)}
                              muted
                              playsInline
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <img
                              src={assetPath(img)}
                              alt={`Preview ${idx + 1}`}
                              className={`w-full h-full ${current.category === 'android' ? 'object-contain' : 'object-cover'
                                }`}
                            />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Title + Status + Actions + Description + Stack + Highlights */}
              <div className="rounded-md border border-bg-surface bg-bg-boot/70 p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg sm:text-xl font-bold text-text-primary tracking-tight">
                    {current.title}
                  </h2>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-bold uppercase tracking-wider border ${STATUS_STYLES[current.status]}`}
                    >
                      {current.status}
                    </span>
                    <span className="text-xs sm:text-sm text-text-muted font-medium">
                      {current.year} · {current.category}
                    </span>
                  </div>
                </div>

                {/* Action buttons right under title for fast skimming */}
                {hasActionLinks && (
                  <div className="flex flex-wrap items-center gap-2.5">
                    {current.links.live && (
                      <a
                        href={current.links.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-md inline-flex items-center gap-2 bg-accent text-bg-boot px-4 py-2 text-xs font-bold uppercase tracking-wider hover:bg-accent-bright transition-colors"
                      >
                        <span>LIVE DEMO ↗</span>
                      </a>
                    )}
                    {current.links.github && (
                      <a
                        href={current.links.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-md inline-flex items-center gap-2 border border-bg-surface bg-bg-surface/60 text-text-primary px-4 py-2 text-xs font-bold uppercase tracking-wider hover:border-accent hover:text-accent transition-colors"
                      >
                        <span>SOURCE CODE</span>
                      </a>
                    )}
                    {current.links.docs && (
                      <a
                        href={current.links.docs}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-md inline-flex items-center gap-2 bg-accent text-bg-boot px-4 py-2 text-xs font-bold uppercase tracking-wider hover:bg-accent-bright transition-colors"
                      >
                        <span>DOCS ↗</span>
                      </a>
                    )}
                    {current.links.pr && (
                      <a
                        href={current.links.pr}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-md inline-flex items-center gap-2 bg-released text-bg-boot px-4 py-2 text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-opacity"
                      >
                        <span>PR ↗</span>
                      </a>
                    )}
                    {current.links.apk && (
                      <a
                        href={current.links.apk}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-md inline-flex items-center gap-2 bg-released text-bg-boot px-4 py-2 text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-opacity"
                      >
                        <span>APK ↗</span>
                      </a>
                    )}
                  </div>
                )}

                <p className="text-sm sm:text-[15px] text-text-muted leading-relaxed">
                  {current.description || current.tagline}
                </p>

                {/* Muted tech stack pills right below description for quick glance */}
                <div className="flex flex-wrap gap-1.5">
                  {current.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-bg-surface bg-bg-surface/35 px-2.5 py-1 text-[11px] sm:text-xs font-medium text-text-muted"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {current.highlights?.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                      // HIGHLIGHTS
                    </div>
                    <ul className="space-y-1.5 text-sm text-text-primary/90 leading-relaxed">
                      {current.highlights.map((hl, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span className="text-accent font-bold">•</span>
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
