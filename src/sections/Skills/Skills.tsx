'use client';

import { useMemo, useState } from 'react';
import type { Project } from '@/data/projects';
import { SKILL_DOMAINS, type SkillDomainId } from '@/data/skills';
import { buildSkillGraph } from '@/lib/skillGraph';
import { InspectCard } from './InspectCard';
import { SkillGraph } from './SkillGraph';
import { SkillList } from './SkillList';
import { SectionHeader } from '@/components/SectionHeader';

interface SkillsProps {
  onOpenProject?: (project: Project) => void;
}

export function Skills({ onOpenProject }: SkillsProps) {
  const graph = useMemo(() => buildSkillGraph(), []);
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>('go');
  const [hoveredSkillId, setHoveredSkillId] = useState<string | null>(null);
  const [activeDomain, setActiveDomain] = useState<SkillDomainId | 'all'>('all');
  const [mobileView, setMobileView] = useState<'list' | 'graph'>('list');

  const selectedSkill = selectedSkillId ? graph.skillsById[selectedSkillId] : null;

  const handleToggleDomain = (domain: SkillDomainId) => {
    setActiveDomain((prev) => (prev === domain ? 'all' : domain));
  };

  return (
    <section id="skills" className="section-container flex min-h-[calc(100vh-3rem)] flex-col">
      <SectionHeader path="~/portfolio/skills/" flag={activeDomain}>
        {/* Mobile List | Graph segmented toggle */}
        <div className="flex w-full rounded-md border border-text-muted/20 bg-bg-surface p-0.5 font-mono text-xs lg:hidden">
          {(['list', 'graph'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setMobileView(mode)}
              className={`flex-1 rounded py-2 uppercase tracking-wider transition-colors ${mobileView === mode
                ? 'bg-accent font-bold text-bg-boot'
                : 'text-text-muted hover:text-text-primary'
                }`}
            >
              {mode}
            </button>
          ))}
        </div>
        {/* Desktop domain filter tabs (lg+) */}
        <div className="hidden flex-wrap items-center gap-4 lg:flex font-mono text-[14px]">
          <button
            type="button"
            onClick={() => setActiveDomain('all')}
            className={`cursor-pointer border-0 bg-transparent p-0 font-bold transition-colors focus:outline-none ${activeDomain === 'all'
              ? 'text-accent'
              : 'text-text-muted hover:text-text-primary'
              }`}
          >
            --all
          </button>
          {SKILL_DOMAINS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => handleToggleDomain(d.id)}
              className={`cursor-pointer border-0 bg-transparent p-0 font-bold transition-colors focus:outline-none ${activeDomain === d.id
                ? 'text-accent'
                : 'text-text-muted hover:text-text-primary'
                }`}
            >
              --{d.label.toLowerCase()}
            </button>
          ))}
        </div>
      </SectionHeader>

      {/* Split view (desktop) / toggled view (mobile) */}
      <div className="grid flex-1 grid-cols-1 gap-6 lg:grid-cols-[360px_1fr]">
        {/* Left cell: relative on desktop so SkillList matches the graph's exact height */}
        <div
          className={
            mobileView === 'list'
              ? 'block lg:relative lg:min-h-0'
              : 'hidden lg:relative lg:block lg:min-h-0'
          }
        >
          <div className="lg:absolute lg:inset-0">
            <SkillList
              skillsByDomain={graph.skillsByDomain}
              selectedSkillId={selectedSkillId}
              activeDomain={activeDomain}
              onSelectSkill={(id) => setSelectedSkillId(id)}
              onHoverSkill={setHoveredSkillId}
            />
          </div>
        </div>

        {/* Right cell: defines the row height */}
        <div className={mobileView === 'graph' ? 'block' : 'hidden lg:block'}>
          <SkillGraph
            width={graph.width}
            height={graph.height}
            nodes={graph.nodes}
            edges={graph.edges}
            selectedSkillId={selectedSkillId}
            hoveredSkillId={hoveredSkillId}
            activeDomain={activeDomain}
            onSelectSkill={(id) => setSelectedSkillId(id)}
            onClearSelection={() => setSelectedSkillId(null)}
            onSelectDomain={handleToggleDomain}
            onHoverSkill={setHoveredSkillId}
          >
            <InspectCard
              skill={selectedSkill}
              skillsById={graph.skillsById}
              onSelectSkill={(id) => setSelectedSkillId(id)}
              onOpenProject={onOpenProject}
              onClose={() => setSelectedSkillId(null)}
            />
          </SkillGraph>
        </div>
      </div>
    </section>
  );
}
