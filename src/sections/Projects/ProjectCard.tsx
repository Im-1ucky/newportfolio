'use client';

import { Project, STATUS_STYLES } from '@/data/projects';
import { assetPath } from '@/lib/path';

interface ProjectCardProps {
  project: Project;
  expanded: boolean;
  focused: boolean;
  onHover: () => void;
  onLeave: () => void;
  onSelect: () => void;
}

export default function ProjectCard({
  project,
  expanded,
  focused,
  onHover,
  onLeave,
  onSelect,
}: ProjectCardProps) {
  const highlights = project.highlights || [];
  const previewHighlights = highlights.slice(0, 2);
  const displayStack = expanded ? project.stack : project.stack.slice(0, 3);
  const thumbnail = project.thumbnail || project.gallery?.[0] || '';
  const isVideo = /\.(mp4|webm|ogg)$/i.test(thumbnail);

  return (
    <div
      tabIndex={0}
      data-nav-item
      onMouseEnter={onHover}
      onMouseMove={onHover}
      onMouseLeave={onLeave}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`rounded-md border-bg-surface bg-bg-boot group relative flex flex-col justify-between border p-4 text-left font-mono transition-[flex-grow,border-color,background-color] duration-300 ease-out select-none cursor-pointer min-w-0 overflow-hidden h-full focus:outline-none ${focused || expanded
        ? 'border-accent bg-bg-surface/30 ring-1 ring-accent'
        : ''
        }`}
    >
      {!expanded ? (
        /* Idle State (Uniform single column layout) */
        <div className="hidden lg:flex flex-col justify-between h-full min-w-0">
          <div>
            {/* Top Meta row */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`px-1.5 py-0.5 text-[11px] font-bold tracking-wider uppercase border shrink-0 ${STATUS_STYLES[project.status]}`}
                >
                  {project.status}
                </span>
                <span className="text-text-muted text-xs font-bold">
                  {project.year}
                </span>
              </div>

              <span className="text-text-muted text-xs font-semibold uppercase tracking-wider shrink-0">
                {project.category}
              </span>
            </div>

            {/* Title & Tagline */}
            <div className="mt-3">
              <h3 className="text-text-primary text-base font-bold tracking-tight transition-colors line-clamp-1">
                {project.title}
              </h3>
              <p className="text-text-muted text-sm font-medium mt-1.5 line-clamp-2 leading-relaxed">
                {project.tagline}
              </p>
            </div>
          </div>

          {/* Thumbnail preview */}
          {thumbnail && (
            <div className="mt-3 aspect-[16/9] w-full overflow-hidden border border-bg-surface bg-bg-boot">
              {isVideo ? (
                <video
                  src={assetPath(thumbnail)}
                  muted
                  playsInline
                  className={`w-full h-full ${project.category === 'android' ? 'object-contain' : 'object-cover'
                    }`}
                />
              ) : (
                <img
                  src={assetPath(thumbnail)}
                  alt={`${project.title} preview`}
                  className={`w-full h-full ${project.category === 'android' ? 'object-contain' : 'object-cover'
                    }`}
                />
              )}
            </div>
          )}
        </div>
      ) : (
        /* Expanded State (Horizontal 2-column split on desktop when hovered/focused) */
        <div className="hidden lg:grid grid-cols-12 gap-4 h-full min-w-0 items-stretch">
          {/* Left Column: 6 cols with media, full 12 cols without media */}
          <div className={`${thumbnail ? 'col-span-6' : 'col-span-12'} flex flex-col justify-between h-full min-w-0`}>
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`px-1.5 py-0.5 text-[11px] font-bold tracking-wider uppercase border shrink-0 ${STATUS_STYLES[project.status]}`}
                  >
                    {project.status}
                  </span>
                  <span className="text-text-muted text-xs font-bold">
                    {project.year}
                  </span>
                </div>
                <span className="text-text-muted text-xs font-semibold uppercase tracking-wider shrink-0">
                  {project.category}
                </span>
              </div>

              <div className="mt-2">
                <h3 className="text-text-primary text-lg font-bold tracking-tight line-clamp-1">
                  {project.title}
                </h3>
                <p className="text-text-muted text-sm font-medium mt-1 line-clamp-2 leading-relaxed">
                  {project.tagline}
                </p>
              </div>

              {/* Compact highlights bullets */}
              <div className="mt-2 space-y-1">
                {previewHighlights.map((hl, i) => (
                  <div key={i} className="flex items-start gap-1.5 text-xs font-medium text-text-muted leading-snug line-clamp-1">
                    <span className="text-accent shrink-0 font-bold">&gt;</span>
                    <span className="truncate">{hl}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Stack & Action buttons pinned at bottom */}
            <div className="mt-auto pt-2 border-t border-bg-surface flex flex-col gap-2 shrink-0">
              <div className="flex items-center gap-1.5 overflow-hidden flex-nowrap">
                {displayStack.slice(0, 3).map((tech) => (
                  <span
                    key={tech}
                    className="border-bg-surface bg-bg-surface/40 text-text-muted text-xs font-medium px-2 py-0.5 border shrink-0"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {project.links.github && (
                  <a
                    href={project.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="border-bg-surface text-text-primary hover:border-accent hover:text-accent inline-flex items-center gap-1 border px-2 py-0.5 text-xs font-bold transition-colors"
                  >
                    [GitHub ↗]
                  </a>
                )}
                {project.links.pr && (
                  <a
                    href={project.links.pr}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="border-bg-surface text-text-primary hover:border-accent hover:text-accent inline-flex items-center gap-1 border px-2 py-0.5 text-xs font-bold transition-colors"
                  >
                    [PR ↗]
                  </a>
                )}
                {project.links.apk && (
                  <a
                    href={project.links.apk}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="border-released/50 bg-released/10 text-released hover:bg-released/20 inline-flex items-center gap-1 border px-2 py-0.5 text-xs font-bold transition-colors"
                  >
                    [APK ↗]
                  </a>
                )}
                {project.links.live && (
                  <a
                    href={project.links.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="border-accent bg-accent/10 text-accent hover:bg-accent/20 inline-flex items-center gap-1 border px-2 py-0.5 text-xs font-bold transition-colors"
                  >
                    [Live ↗]
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right Column (6 cols): Rendered only when thumbnail exists */}
          {thumbnail && (
            <div className="col-span-6 flex items-center justify-center min-w-0">
              <div className="aspect-[16/9] w-full border border-bg-surface bg-bg-boot overflow-hidden flex items-center justify-center">
                {isVideo ? (
                  <video
                    src={assetPath(thumbnail)}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className={`w-full h-full ${project.category === 'android' ? 'object-contain' : 'object-cover'
                      }`}
                  />
                ) : (
                  <img
                    src={assetPath(thumbnail)}
                    alt={`${project.title} preview`}
                    className={`w-full h-full ${project.category === 'android' ? 'object-contain' : 'object-cover'
                      }`}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mobile view fallback when expanded state is false */}
      <div className="lg:hidden flex flex-col justify-between h-full min-w-0">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`px-1.5 py-0.5 text-[11px] font-bold tracking-wider uppercase border shrink-0 ${STATUS_STYLES[project.status]}`}
              >
                {project.status}
              </span>
              <span className="text-text-muted text-xs font-bold">
                {project.year}
              </span>
            </div>
            <span className="text-text-muted text-xs font-semibold uppercase tracking-wider shrink-0">
              {project.category}
            </span>
          </div>

          <div className="mt-3">
            <h3 className="text-text-primary text-base font-bold tracking-tight line-clamp-1">
              {project.title}
            </h3>
            <p className="text-text-muted text-sm font-medium mt-1.5 line-clamp-2 leading-relaxed">
              {project.tagline}
            </p>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-bg-surface flex items-center justify-between">
          <div className="flex items-center gap-1.5 overflow-hidden flex-nowrap">
            {project.stack.slice(0, 2).map((tech) => (
              <span
                key={tech}
                className="border-bg-surface bg-bg-surface/40 text-text-muted text-xs font-medium px-2 py-0.5 border shrink-0"
              >
                {tech}
              </span>
            ))}
          </div>
          <span className="text-accent text-xs font-bold shrink-0">
            [ view → ]
          </span>
        </div>
      </div>
    </div>
  );
}
