'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { PROJECTS, Project, ProjectCategory } from '@/data/projects';
import ProjectRow from './ProjectRow';
import ProjectCard from './ProjectCard';
import ProjectModal from './ProjectModal';

type FilterTab = 'all' | ProjectCategory;

export default function ProjectsSection() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [focusedIdx, setFocusedIdx] = useState<number | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [mobileLimit, setMobileLimit] = useState<number>(4);
  const [desktopRowsLimit, setDesktopRowsLimit] = useState<number>(2);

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

  // Counts for tabs
  const counts = useMemo(() => {
    return {
      all: PROJECTS.length,
      fullstack: PROJECTS.filter((p) => p.category === 'fullstack').length,
      systems: PROJECTS.filter((p) => p.category === 'systems').length,
      android: PROJECTS.filter((p) => p.category === 'android').length,
    };
  }, []);

  // Sync modal with URL search param ?project=<slug> via callback / initialization
  const projectSlugParam = searchParams.get('project');
  const activeSelectedProject = useMemo(() => {
    if (selectedProject) return selectedProject;
    if (projectSlugParam) {
      return PROJECTS.find((p) => p.slug === projectSlugParam) || null;
    }
    return null;
  }, [selectedProject, projectSlugParam]);

  // Open modal & push ?project=<slug> without scrolling
  const handleOpenModal = useCallback(
    (project: Project) => {
      setSelectedProject(project);
      const params = new URLSearchParams(searchParams.toString());
      params.set('project', project.slug);
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [router, pathname, searchParams]
  );

  // Close modal & remove ?project=<slug>
  const handleCloseModal = useCallback(() => {
    setSelectedProject(null);
    const params = new URLSearchParams(searchParams.toString());
    params.delete('project');
    const queryStr = params.toString();
    router.push(queryStr ? `${pathname}?${queryStr}` : pathname, { scroll: false });
  }, [router, pathname, searchParams]);

  // Keyboard Navigation (Vim: h/l left/right, j/k down/up, Enter, Esc)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing inside input/textarea/select or modal is open
      const target = e.target as HTMLElement;
      if (
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName) ||
        activeSelectedProject !== null
      ) {
        return;
      }

      const cur = focusedIdx ?? hoveredIdx;

      if (e.key === 'l' || e.key === 'ArrowRight') {
        e.preventDefault();
        setHoveredIdx(null);
        setFocusedIdx(cur === null ? 0 : Math.min(cur + 1, filteredProjects.length - 1));
      } else if (e.key === 'h' || e.key === 'ArrowLeft') {
        e.preventDefault();
        setHoveredIdx(null);
        setFocusedIdx(cur === null ? 0 : Math.max(cur - 1, 0));
      } else if (e.key === 'j' || e.key === 'ArrowDown') {
        e.preventDefault();
        setHoveredIdx(null);
        setFocusedIdx(cur === null ? 0 : cur + 3 < filteredProjects.length ? cur + 3 : cur);
      } else if (e.key === 'k' || e.key === 'ArrowUp') {
        e.preventDefault();
        setHoveredIdx(null);
        setFocusedIdx(cur === null ? 0 : cur - 3 >= 0 ? cur - 3 : cur);
      } else if (e.key === 'Enter') {
        if (cur !== null && filteredProjects[cur]) {
          e.preventDefault();
          handleOpenModal(filteredProjects[cur]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredProjects, focusedIdx, hoveredIdx, activeSelectedProject, handleOpenModal]);

  // Chunk filtered projects into rows of 3 for desktop flexbox
  const rows = useMemo(() => {
    const result: Project[][] = [];
    for (let i = 0; i < filteredProjects.length; i += 3) {
      result.push(filteredProjects.slice(i, i + 3));
    }
    return result;
  }, [filteredProjects]);

  const visibleRows = activeTab === 'all' ? rows.slice(0, desktopRowsLimit) : rows;

  return (
    <section id="projects" className="w-full bg-bg-primary text-text-primary py-20 px-6 lg:px-14 font-mono">
      {/* Outer wrapper: match mobile vertical spacing to card gap */}
      <div className="w-full space-y-3 lg:space-y-8">
        {/* Header: gap-3 matches space-y-3 above and below the filter */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 lg:gap-4">
          <div className="flex items-center gap-2 text-lg sm:text-xl font-mono whitespace-nowrap overflow-x-auto">
            <span className="text-text-primary font-bold">~/portfolio/projects/</span>
            <span className="hidden sm:inline text-text-muted font-normal">
              --{activeTab}
            </span>
          </div>

          {/* Mobile dropdown (< md) */}
          <div className="relative md:hidden">
            <select
              value={activeTab}
              onChange={(e) => {
                setActiveTab(e.target.value as FilterTab);
                setFocusedIdx(0);
                setHoveredIdx(null);
              }}
              aria-label="Filter projects by category"
              className="w-full rounded-md border border-bg-surface bg-bg-boot px-3 py-2 text-sm font-bold text-text-primary focus:outline-none"
            >
              <option value="all" className="bg-bg-boot text-text-primary">
                --all
              </option>
              <option value="fullstack" className="bg-bg-boot text-text-primary">
                --fullstack
              </option>
              <option value="systems" className="bg-bg-boot text-text-primary">
                --systems
              </option>
              <option value="android" className="bg-bg-boot text-text-primary">
                --android
              </option>
            </select>
          </div>

          {/* Desktop filter tabs (md+) */}
          <div className="hidden md:flex items-center gap-5 flex-wrap">
            {(['all', 'fullstack', 'systems', 'android'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setActiveTab(tab);
                  setFocusedIdx(0);
                  setHoveredIdx(null);
                }}
                className={`border-0 bg-transparent p-0 text-[16px] font-bold font-mono cursor-pointer transition-colors focus:outline-none ${activeTab === tab
                  ? 'text-accent'
                  : 'text-text-muted hover:text-text-primary'
                  }`}
              >
                --{tab}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop Layout: Flexbox Expanding Rows */}
        <div className="hidden lg:block space-y-4" onMouseLeave={() => setHoveredIdx(null)}>
          {visibleRows.map((_, rowIndex) => (
            <ProjectRow
              key={`${activeTab}-${rowIndex}`}
              projects={filteredProjects}
              rowIndex={rowIndex}
              hoveredIndex={hoveredIdx}
              focusedIndex={focusedIdx}
              onHoverCard={(idx) => {
                setHoveredIdx(idx);
                setFocusedIdx(null);
              }}
              onLeaveRow={() => setHoveredIdx(null)}
              onSelectCard={handleOpenModal}
            />
          ))}

          {activeTab === 'all' && rows.length > 2 && (
            <button
              type="button"
              onClick={() =>
                setDesktopRowsLimit((prev) => (prev < rows.length ? rows.length : 2))
              }
              className="w-full rounded-md border border-bg-surface bg-bg-boot px-4 py-2.5 text-sm font-mono text-accent transition-colors hover:border-accent cursor-pointer"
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
