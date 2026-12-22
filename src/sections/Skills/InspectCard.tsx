'use client';

import { useEffect, useRef } from 'react';
import type { Project } from '@/data/projects';
import { SKILL_DOMAINS } from '@/data/skills';
import type { EnrichedSkill } from '@/lib/skillGraph';

export type InspectFocusItem =
  | { kind: 'skill'; id: string }
  | { kind: 'project'; project: Project };

interface InspectCardProps {
  skill: EnrichedSkill | null;
  skillsById: Record<string, EnrichedSkill>;
  isFocused?: boolean;
  focusedIndex?: number;
  onFocusIndexChange?: (index: number) => void;
  onSelectSkill: (id: string) => void;
  onOpenProject?: (project: Project) => void;
  onClose: () => void;
}

export function InspectCard({
  skill,
  skillsById,
  isFocused = false,
  focusedIndex = 0,
  onFocusIndexChange,
  onSelectSkill,
  onOpenProject,
  onClose,
}: InspectCardProps) {
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!isFocused) return;
    itemRefs.current[focusedIndex]?.scrollIntoView({
      block: 'nearest',
      behavior: 'auto',
    });
  }, [isFocused, focusedIndex]);

  if (!skill) return null;

  const domain = SKILL_DOMAINS.find((d) => d.id === skill.domain);
  const connected = (skill.related ?? [])
    .map((id) => skillsById[id])
    .filter(Boolean);

  const focusItems: InspectFocusItem[] = [
    ...connected.map((item) => ({ kind: 'skill' as const, id: item.id })),
    ...skill.projects.map((project) => ({ kind: 'project' as const, project })),
  ];

  return (
    <div
      className={`pointer-events-auto absolute bottom-3 right-3 z-20 w-[min(320px,calc(100%-1.5rem))] rounded-md border bg-bg-boot/95 p-3.5 font-mono text-xs backdrop-blur-sm transition-colors ${isFocused ? 'border-accent ring-1 ring-accent/40' : 'border-text-muted/25'
        }`}
    >
      <div className="mb-2 flex items-center justify-between border-b border-text-muted/20 pb-1.5">
        <span className="font-semibold text-text-primary">
          INSPECT // <span className="text-accent">{skill.label}</span>
        </span>
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer text-text-muted transition-colors hover:text-text-primary"
          aria-label="Close inspector"
        >
          [×]
        </button>
      </div>

      <div className="space-y-2 text-[11px] text-text-muted">
        <p>
          <span className="text-text-primary">Domain:</span> {domain?.label}
        </p>

        {connected.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-text-primary">Connected:</span>
            {connected.map((item, idx) => {
              const active = isFocused && focusedIndex === idx;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  type="button"
                  onMouseEnter={() => onFocusIndexChange?.(idx)}
                  onClick={() => onSelectSkill(item.id)}
                  className={`cursor-pointer rounded border px-1.5 py-0.5 text-[10px] transition-colors ${active
                    ? 'border-accent bg-accent/15 text-accent'
                    : 'border-text-muted/20 text-text-muted hover:border-accent/60 hover:text-accent'
                    }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        )}

        <div>
          <span className="text-text-primary">Projects:</span>{' '}
          {skill.projects.length > 0 ? (
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {skill.projects.map((project, pIdx) => {
                const itemIdx = connected.length + pIdx;
                const active = isFocused && focusedIndex === itemIdx;
                return (
                  <button
                    key={project.slug}
                    ref={(el) => {
                      itemRefs.current[itemIdx] = el;
                    }}
                    type="button"
                    onMouseEnter={() => onFocusIndexChange?.(itemIdx)}
                    onClick={() => onOpenProject?.(project)}
                    className={`cursor-pointer rounded border px-2 py-0.5 text-[10px] transition-colors ${active
                      ? 'border-accent bg-accent/25 text-accent ring-1 ring-accent/40'
                      : 'border-accent/40 bg-accent/10 text-accent hover:bg-accent/20'
                      }`}
                  >
                    [{project.title}]
                  </button>
                );
              })}
            </div>
          ) : (
            <span className="italic text-text-muted/70">
              {skill.note ?? 'No public projects linked yet'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
