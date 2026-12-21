'use client';

import { useEffect, useMemo, useState } from 'react';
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
    if (project) {
      const idx = PROJECTS.findIndex((p) => p.slug === project.slug);
      setNavIdx(idx >= 0 ? idx : 0);
    }
  }, [project]);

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

  // Lock scroll + keyboard navigation (Esc, j/k, Enter)
  useEffect(() => {
    if (!current) return;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'j' || e.key === 'ArrowDown') {
        e.preventDefault();
        setNavIdx((prev) => Math.min(prev + 1, visibleProjects.length - 1));
      } else if (e.key === 'k' || e.key === 'ArrowUp') {
        e.preventDefault();
        setNavIdx((prev) => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter' && visibleProjects[navIdx]) {
        e.preventDefault();
        selectProject(visibleProjects[navIdx]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [current, navIdx, visibleProjects, onClose]);

  if (!current) return null;

  const isVideo = /\.(mp4|webm|ogg)$/i.test(activeImage);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      className="fixed inset-0 z-50 flex items-center justify-center p-0 lg:p-5 bg-black/85 backdrop-blur-sm font-mono overflow-y-auto"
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
            <span className="hidden lg:inline text-xs">[ESC]</span>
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
                const isKeyboardCursor = idx === navIdx && !isActive;

                return (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => selectProject(item)}
                    onMouseEnter={() => setNavIdx(idx)}
                    className={`w-full rounded-md text-left px-4 py-4 border transition-colors cursor-pointer ${isActive
                      ? 'border-accent bg-accent/10'
                      : isKeyboardCursor
                        ? 'border-accent/50 bg-bg-surface/40'
                        : 'border-bg-surface/70 bg-bg-boot/60 hover:border-text-muted/50'
                      }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-sm font-bold truncate ${isActive ? 'text-accent' : 'text-text-primary'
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
            <div className="border-t border-bg-surface px-4 py-2.5 text-[11px] text-text-muted bg-bg-primary shrink-0">
              Navigation: <span className="text-accent">[j/k]</span> Move ·{' '}
              <span className="text-accent">[Enter]</span> View ·{' '}
              <span className="text-accent">[Esc]</span> Close
            </div>
          </aside>

          {/* Right pane: Terminal inspector */}
          <div className="flex-1 min-w-0 h-full flex flex-col border border-bg-surface bg-bg-primary/40 overflow-hidden">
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
                    const imgIsVideo = /\.(mp4|webm|ogg)$/i.test(img);
                    return (
                      <button
                        key={`${img}-${idx}`}
                        type="button"
                        onClick={() => setActiveImageIdx(idx)}
                        className={`w-32 sm:w-40 shrink-0 cursor-pointer group ${selected ? 'opacity-100' : 'opacity-75 hover:opacity-100'
                          }`}
                      >
                        <div
                          className={`aspect-[16/10] w-full rounded-md overflow-hidden border bg-bg-boot ${selected
                            ? 'border-text-primary ring-1 ring-text-primary/40'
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

              {/* Title (left) + Status/Year/Category (right) + overview */}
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

                <p className="text-sm sm:text-[15px] text-text-muted leading-relaxed">
                  {current.description || current.tagline}
                </p>

                {current.highlights?.length > 0 && (
                  <div className="pt-1 space-y-2">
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

                {/* Tech stack pills */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {current.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-bg-surface bg-bg-surface/50 px-3 py-1.5 text-xs sm:text-[13px] font-medium text-text-primary"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom action bar */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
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
                {current.links.apk && (
                  <a
                    href={current.links.apk}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md inline-flex items-center gap-2 border border-released/50 bg-released/10 text-released px-4 py-2 text-xs font-bold uppercase tracking-wider hover:bg-released/20 transition-colors"
                  >
                    <span>APK ↗</span>
                  </a>
                )}
                {current.links.pr && (
                  <a
                    href={current.links.pr}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md inline-flex items-center gap-2 border border-bg-surface bg-bg-surface/40 text-text-primary px-4 py-2 text-xs font-bold uppercase tracking-wider hover:border-accent hover:text-accent transition-colors"
                  >
                    <span>PR ↗</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
