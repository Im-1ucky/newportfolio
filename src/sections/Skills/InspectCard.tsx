'use client';

import type { Project } from '@/data/projects';
import { SKILL_DOMAINS } from '@/data/skills';
import type { EnrichedSkill } from '@/lib/skillGraph';

interface InspectCardProps {
  skill: EnrichedSkill | null;
  skillsById: Record<string, EnrichedSkill>;
  onSelectSkill: (id: string) => void;
  onOpenProject?: (project: Project) => void;
  onClose: () => void;
}

export function InspectCard({
  skill,
  skillsById,
  onSelectSkill,
  onOpenProject,
  onClose,
}: InspectCardProps) {
  if (!skill) return null;

  const domain = SKILL_DOMAINS.find((d) => d.id === skill.domain);
  const connected = (skill.related ?? [])
    .map((id) => skillsById[id])
    .filter(Boolean);

  return (
    <div className="pointer-events-auto absolute bottom-3 right-3 z-20 w-[min(320px,calc(100%-1.5rem))] rounded-md border border-text-muted/25 bg-bg-boot/95 p-3.5 font-mono text-xs backdrop-blur-sm">
      <div className="mb-2 flex items-center justify-between border-b border-text-muted/20 pb-1.5">
        <span className="font-semibold text-text-primary">
          INSPECT // <span className="text-accent">{skill.label}</span>
        </span>
        <button
          type="button"
          onClick={onClose}
          className="text-text-muted transition-colors hover:text-text-primary"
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
            {connected.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSkill(item.id)}
                className="rounded border border-text-muted/20 px-1.5 py-0.5 text-[10px] text-text-muted transition-colors hover:border-accent/60 hover:text-accent"
              >
                {item.label}
              </button>
            ))}
          </div>
        )}

        <div>
          <span className="text-text-primary">Projects:</span>{' '}
          {skill.projects.length > 0 ? (
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {skill.projects.map((project) => (
                <button
                  key={project.slug}
                  type="button"
                  onClick={() => onOpenProject?.(project)}
                  className="rounded border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] text-accent transition-colors hover:bg-accent/20"
                >
                  [{project.title}]
                </button>
              ))}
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
