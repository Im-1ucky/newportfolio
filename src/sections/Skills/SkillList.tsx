'use client';

import { useEffect, useRef } from 'react';
import { SKILL_DOMAINS, type SkillDomainId } from '@/data/skills';
import type { EnrichedSkill } from '@/lib/skillGraph';
import { SkillIcon } from './SkillIcon';

interface SkillListProps {
  skillsByDomain: Record<SkillDomainId, EnrichedSkill[]>;
  selectedSkillId: string | null;
  activeDomain: SkillDomainId | 'all';
  onSelectSkill: (id: string) => void;
  onHoverSkill: (id: string | null) => void;
}

export function SkillList({
  skillsByDomain,
  selectedSkillId,
  activeDomain,
  onSelectSkill,
  onHoverSkill,
}: SkillListProps) {
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (!selectedSkillId) return;
    const el = itemRefs.current[selectedSkillId];
    el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [selectedSkillId]);

  const visibleDomains =
    activeDomain === 'all'
      ? SKILL_DOMAINS
      : SKILL_DOMAINS.filter((d) => d.id === activeDomain);

  return (
    <div className="space-y-5 overflow-y-auto pr-1 lg:h-full">
      {visibleDomains.map((domain) => {
        const items = skillsByDomain[domain.id] ?? [];
        return (
          <div key={domain.id}>
            <div className="mb-2 flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-text-muted">
              <span
                className="inline-block h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: domain.color }}
              />
              <span>
                [ {domain.index} / {domain.label} ]
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {items.map((skill) => {
                const isSelected = selectedSkillId === skill.id;
                const count = skill.projects.length;
                return (
                  <button
                    key={skill.id}
                    ref={(el) => {
                      itemRefs.current[skill.id] = el;
                    }}
                    type="button"
                    onClick={() => onSelectSkill(skill.id)}
                    onMouseEnter={() => onHoverSkill(skill.id)}
                    onMouseLeave={() => onHoverSkill(null)}
                    className={`group flex items-center justify-between rounded-md border px-3 py-2 text-left font-mono text-xs transition-colors ${isSelected
                        ? 'border-accent bg-accent/10 text-text-primary'
                        : 'border-text-muted/20 bg-bg-surface/60 text-text-primary hover:border-accent/50'
                      }`}
                  >
                    <span className="flex min-w-0 items-center gap-2 truncate">
                      <SkillIcon id={skill.id} />
                      <span className="truncate">{skill.label}</span>
                    </span>
                    <span
                      className={`ml-2 shrink-0 text-[10px] ${isSelected ? 'text-accent' : 'text-text-muted'
                        }`}
                    >
                      [{count}]
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
