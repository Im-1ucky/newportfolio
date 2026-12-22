'use client';

import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { PROJECTS, Project, ProjectCategory } from '@/data/projects';
import { SectionHeader } from '@/components/SectionHeader';
import { useKeyHandler } from '@/components/KeyboardNav';
import ProjectRow from './ProjectRow';
import ProjectCard from './ProjectCard';
import ProjectModal from './ProjectModal';

type FilterTab = 'all' | ProjectCategory;

const FILTER_TABS: FilterTab[] = ['all', 'fullstack', 'systems', 'android'];

interface ProjectsSectionProps {
  externalProject?: Project | null;
  onExternalProjectHandled?: () => void;
}

export default function ProjectsSection({
  externalProject,
  onExternalProjectHandled,
}: ProjectsSectionProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [focusedIdx, setFocusedIdx] = useState<number | null>(null);
  const [showMoreFocused, setShowMoreFocused] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [mobileLimit, setMobileLimit] = useState<number>(4);
  const [desktopRowsLimit, setDesktopRowsLimit] = useState<number>(2);

  const showMoreBtnRef = useRef<HTMLButtonElement | null>(null);

  // Filter projects based on activeTab
  const filteredProjects = useMemo(() => {
    const list =
      activeTab === 'all'
        ? PROJECTS
        : PROJECTS.filter((p) => p.category === activeTab);

    return [...list].sort(
      (a, b) => (a.priority ?? Infinity) - (b.priority ?? Infinity)
    );
  }, [activeTab]);

  // Chunk filtered projects into rows of 3 for desktop flexbox
  const rows = useMemo(() => {
    const result: Project[][] = [];
    for (let i = 0; i < filteredProjects.length; i += 3) {
      result.push(filteredProjects.slice(i, i + 3));
    }
    return result;
  }, [filteredProjects]);

  const hasDesktopShowMore = activeTab === 'all' && rows.length > 2;
  const visibleRows = hasDesktopShowMore ? rows.slice(0, desktopRowsLimit) : rows;
  const visibleCount = hasDesktopShowMore
    ? Math.min(desktopRowsLimit * 3, filteredProjects.length)
    : filteredProjects.length;

  // Sync modal with URL search param ?project=<slug> via callback / initialization
  const projectSlugParam = searchParams.get('project');
  const activeSelectedProject = useMemo(() => {
    if (selectedProject) return selectedProject;
    if (projectSlugParam) {
      return PROJECTS.find((p) => p.slug === projectSlugParam) || null;
    }
    return null;
  }, [selectedProject, projectSlugParam]);

  // Open modal & replace ?project=<slug> without scrolling
  const handleOpenModal = useCallback(
    (project: Project) => {
      setSelectedProject(project);
      const params = new URLSearchParams(searchParams.toString());
      params.set('project', project.slug);
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [router, pathname, searchParams]
  );

  // Handle project open requests coming from Skills / InspectCard
  useEffect(() => {
    if (!externalProject) return;
    setActiveTab('all');
    setShowMoreFocused(false);
    setSelectedProject(externalProject);
    const idx = PROJECTS.findIndex((p) => p.slug === externalProject.slug);
    if (idx !== -1) {
      const neededRows = Math.floor(idx / 3) + 1;
      setDesktopRowsLimit((prev) => Math.max(prev, neededRows));
      setMobileLimit((prev) => Math.max(prev, idx + 1));
    }
    onExternalProjectHandled?.();
  }, [externalProject, onExternalProjectHandled]);

  // Close modal & remove ?project=<slug>
  const handleCloseModal = useCallback(() => {
    setSelectedProject(null);
    const params = new URLSearchParams(searchParams.toString());
    params.delete('project');
    const queryStr = params.toString();
    router.replace(queryStr ? `${pathname}?${queryStr}` : pathname, { scroll: false });
  }, [router, pathname, searchParams]);

  const toggleDesktopRows = useCallback(() => {
    setDesktopRowsLimit((prev) => {
      const expanding = prev < rows.length;
      if (expanding) {
        setShowMoreFocused(false);
        setFocusedIdx(prev * 3);
        return rows.length;
      }
      setShowMoreFocused(false);
      setFocusedIdx(Math.max(0, Math.min(2 * 3, filteredProjects.length) - 3));
      return 2;
    });
  }, [filteredProjects.length, rows.length]);

  // Keyboard Navigation (Vim: h/l left/right, j/k down/up, Tab/Shift+Tab filter, Enter, Esc)
  useKeyHandler(
    'projects',
    (e) => {
      if (showMoreFocused) {
        if (e.key === 'k' || e.key === 'ArrowUp') {
          e.preventDefault();
          setShowMoreFocused(false);
          setHoveredIdx(null);
          setFocusedIdx(Math.max(0, visibleCount - 3));
          return true;
        }
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleDesktopRows();
          return true;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          setShowMoreFocused(false);
          return true;
        }
        return false;
      }

      const cur = focusedIdx ?? hoveredIdx;

      if (e.key === 'Tab') {
        e.preventDefault();
        const step = e.shiftKey ? -1 : 1;
        const currentIdx = FILTER_TABS.indexOf(activeTab);
        const nextTab =
          FILTER_TABS[(currentIdx + step + FILTER_TABS.length) % FILTER_TABS.length];
        setActiveTab(nextTab);
        setShowMoreFocused(false);
        setFocusedIdx(0);
        setHoveredIdx(null);
        return true;
      }
      if (e.key === 'l' || e.key === 'ArrowRight') {
        e.preventDefault();
        setShowMoreFocused(false);
        setHoveredIdx(null);
        setFocusedIdx(cur === null ? 0 : Math.min(cur + 1, visibleCount - 1));
        return true;
      }
      if (e.key === 'h' || e.key === 'ArrowLeft') {
        e.preventDefault();
        setShowMoreFocused(false);
        setHoveredIdx(null);
        setFocusedIdx(cur === null ? 0 : Math.max(cur - 1, 0));
        return true;
      }
      if (e.key === 'j' || e.key === 'ArrowDown') {
        e.preventDefault();
        setHoveredIdx(null);
        if (cur === null) {
          setShowMoreFocused(false);
          setFocusedIdx(0);
          return true;
        }
        const next = cur + 3;
        if (next < visibleCount) {
          setShowMoreFocused(false);
          setFocusedIdx(next);
        } else if (hasDesktopShowMore) {
          setFocusedIdx(null);
          setShowMoreFocused(true);
          showMoreBtnRef.current?.scrollIntoView({ block: 'nearest', behavior: 'auto' });
        } else {
          setFocusedIdx(cur);
        }
        return true;
      }
      if (e.key === 'k' || e.key === 'ArrowUp') {
        e.preventDefault();
        setShowMoreFocused(false);
        setHoveredIdx(null);
        setFocusedIdx(cur === null ? 0 : cur - 3 >= 0 ? cur - 3 : cur);
        return true;
      }
      if (e.key === 'Enter' && cur !== null && filteredProjects[cur]) {
        e.preventDefault();
        handleOpenModal(filteredProjects[cur]);
        return true;
      }

      return false;
    },
    activeSelectedProject === null
  );

  return (
    <section id="projects" className="section-container">
      {/* Outer wrapper: match mobile vertical spacing to card gap */}
      <div className="flex w-full flex-col">
        <SectionHeader path="~/portfolio/projects/" flag={activeTab}>
          {/* Mobile dropdown (< md) */}
          <div className="relative w-full md:hidden">
            <select
              value={activeTab}
              onChange={(e) => {
                setActiveTab(e.target.value as FilterTab);
                setShowMoreFocused(false);
                setFocusedIdx(0);
                setHoveredIdx(null);
              }}
              aria-label="Filter projects by category"
              className="w-full rounded-md border border-bg-surface bg-bg-boot px-3 py-2 text-sm font-bold text-text-primary focus:outline-none"
            >
              <option value="all">--all</option>
              <option value="fullstack">--fullstack</option>
              <option value="systems">--systems</option>
              <option value="android">--android</option>
            </select>
          </div>

          {/* Desktop filter tabs (md+) */}
          <div className="hidden flex-wrap items-center gap-5 md:flex">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setActiveTab(tab);
                  setShowMoreFocused(false);
                  setFocusedIdx(0);
                  setHoveredIdx(null);
                }}
                className={`cursor-pointer border-0 bg-transparent p-0 font-mono text-[16px] font-bold transition-colors focus:outline-none ${activeTab === tab
                  ? 'text-accent'
                  : 'text-text-muted hover:text-text-primary'
                  }`}
              >
                --{tab}
              </button>
            ))}
          </div>
        </SectionHeader>

        {/* Desktop Layout: Flexbox Expanding Rows */}
        <div
          className="hidden lg:block space-y-3"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          {visibleRows.map((_, rowIndex) => (
            <ProjectRow
              key={`${activeTab}-${rowIndex}`}
              projects={filteredProjects}
              rowIndex={rowIndex}
              hoveredIndex={hoveredIdx}
              focusedIndex={focusedIdx}
              onHoverCard={(idx) => {
                setShowMoreFocused(false);
                setHoveredIdx(idx);
                setFocusedIdx(null);
              }}
              onLeaveRow={() => setHoveredIdx(null)}
              onSelectCard={handleOpenModal}
            />
          ))}

          {hasDesktopShowMore && (
            <button
              ref={showMoreBtnRef}
              type="button"
              onClick={toggleDesktopRows}
              className={`w-full rounded-md border bg-bg-boot px-4 py-2 text-sm font-mono text-accent transition-colors cursor-pointer ${showMoreFocused
                  ? 'border-accent bg-accent/10 ring-1 ring-accent/50'
                  : 'border-bg-surface hover:border-accent'
                }`}
            >
              {desktopRowsLimit < rows.length
                ? `[ show ${filteredProjects.length - desktopRowsLimit * 3} more projects ]`
                : '[ show less ]'}
            </button>
          )}
        </div>

        {/* Mobile Layout (< lg): Vertical Stack with Show-More Cap */}
        <div className="flex flex-col gap-3 lg:hidden">
          {(activeTab === 'all'
            ? filteredProjects.slice(0, mobileLimit)
            : filteredProjects
          ).map((project) => (
            <ProjectCard
              key={project.slug}
              project={project}
              expanded={false}
              focused={false}
              onHover={() => { }}
              onLeave={() => { }}
              onSelect={() => handleOpenModal(project)}
            />
          ))}
          {activeTab === 'all' && filteredProjects.length > 4 && (
            <button
              type="button"
              onClick={() =>
                setMobileLimit((prev) =>
                  prev < filteredProjects.length ? filteredProjects.length : 4
                )
              }
              className="w-full rounded-md border border-bg-surface bg-bg-boot px-4 py-2.5 text-sm font-mono text-accent transition-colors hover:border-accent cursor-pointer"
            >
              {mobileLimit < filteredProjects.length
                ? `[ show ${filteredProjects.length - mobileLimit} more projects ]`
                : '[ show less ]'}
            </button>
          )}
        </div>
      </div>

      {/* Shareable URL-Synced Modal */}
      <ProjectModal
        project={activeSelectedProject}
        onClose={handleCloseModal}
        onSelectProject={handleOpenModal}
      />
    </section>
  );
}
