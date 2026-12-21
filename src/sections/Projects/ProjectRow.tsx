'use client';

import { Project } from '@/data/projects';
import ProjectCard from './ProjectCard';

interface ProjectRowProps {
  projects: Project[];
  rowIndex: number;
  hoveredIndex: number | null;
  focusedIndex: number | null;
  onHoverCard: (globalIdx: number) => void;
  onLeaveRow: () => void;
  onSelectCard: (project: Project) => void;
}

export default function ProjectRow({
  projects,
  rowIndex,
  hoveredIndex,
  focusedIndex,
  onHoverCard,
  onLeaveRow,
  onSelectCard,
}: ProjectRowProps) {
  // Each row has up to 3 cards
  const startIdx = rowIndex * 3;
  const rowProjects = projects.slice(startIdx, startIdx + 3);

  // Check if any card in this specific row is hovered or focused
  const hasExpandedInRow = rowProjects.some((_, cIdx) => {
    const gIdx = startIdx + cIdx;
    return hoveredIndex === gIdx || focusedIndex === gIdx;
  });

  return (
    <div
      className="hidden lg:flex w-full gap-4 h-[330px] items-stretch"
      onMouseLeave={onLeaveRow}
    >
      {rowProjects.map((project, colIdx) => {
        const globalIdx = startIdx + colIdx;
        const isHovered = hoveredIndex === globalIdx;
        const isFocused = focusedIndex === globalIdx;
        const expanded = isHovered || isFocused;

        const flexClass = hasExpandedInRow
          ? expanded
            ? 'flex-[2]'
            : 'flex-[1]'
          : 'flex-1';

        return (
          <div
            key={project.slug}
            className={`${flexClass} h-full min-w-0 transition-[flex-grow] duration-300 ease-out`}
          >
            <ProjectCard
              project={project}
              expanded={expanded}
              focused={isFocused}
              onHover={() => onHoverCard(globalIdx)}
              onLeave={() => { }}
              onSelect={() => onSelectCard(project)}
            />
          </div>
        );
      })}
    </div>
  );
}
