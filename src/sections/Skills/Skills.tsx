'use client';

import { useMemo, useState } from 'react';
import type { Project } from '@/data/projects';
import { SKILL_DOMAINS, type SkillDomainId } from '@/data/skills';
import { buildSkillGraph } from '@/lib/skillGraph';
import { InspectCard } from './InspectCard';
import { SkillGraph } from './SkillGraph';
import { SkillList } from './SkillList';
import { SectionHeader } from '@/components/SectionHeader';
import { useKeyHandler } from '@/components/KeyboardNav';

interface SkillsProps {
  onOpenProject?: (project: Project) => void;
}

export function Skills({ onOpenProject }: SkillsProps) {
  const graph = useMemo(() => buildSkillGraph(), []);
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>('go');
  const [hoveredSkillId, setHoveredSkillId] = useState<string | null>(null);
  const [activeDomain, setActiveDomain] = useState<SkillDomainId | 'all'>('all');
  const [mobileView, setMobileView] = useState<'list' | 'graph'>('list');
  const [inspectFocused, setInspectFocused] = useState(false);
  const [inspectIdx, setInspectIdx] = useState(0);

  const selectedSkill = selectedSkillId ? graph.skillsById[selectedSkillId] : null;

  const domainOrder = useMemo<(SkillDomainId | 'all')[]>(
    () => ['all', ...SKILL_DOMAINS.map((d) => d.id)],
    []
  );

  const visibleSkills = useMemo(() => {
    if (activeDomain === 'all') {
      return SKILL_DOMAINS.flatMap((d) => graph.skillsByDomain[d.id] ?? []);
    }
    return graph.skillsByDomain[activeDomain] ?? [];
  }, [activeDomain, graph.skillsByDomain]);

  const inspectItems = useMemo(() => {
    if (!selectedSkill) return [];
    const connected = (selectedSkill.related ?? [])
      .map((id) => graph.skillsById[id])
      .filter(Boolean)
      .map((item) => ({ kind: 'skill' as const, id: item.id }));
    const projects = selectedSkill.projects.map((project) => ({
      kind: 'project' as const,
      project,
    }));
    return [...connected, ...projects];
  }, [selectedSkill, graph.skillsById]);

  const handleToggleDomain = (domain: SkillDomainId) => {
    setActiveDomain((prev) => (prev === domain ? 'all' : domain));
  };

  useKeyHandler('skills', (e) => {
    const key = e.key;

    // 1. InspectCard mode takes priority over the skill list
    if (inspectFocused && selectedSkill) {
      if (key === 'Escape') {
        e.preventDefault();
        setInspectFocused(false);
        return true;
      }

      if (key === 'i' || key === 'I') {
        e.preventDefault();
        setInspectFocused(false);
        return true;
      }

      if (inspectItems.length > 0) {
        if (key === 'ArrowDown' || key === 'j') {
          e.preventDefault();
          setInspectIdx((prev) => (prev + 1) % inspectItems.length);
          return true;
        }
        if (key === 'ArrowUp' || key === 'k') {
          e.preventDefault();
          setInspectIdx((prev) => (prev - 1 + inspectItems.length) % inspectItems.length);
          return true;
        }
        if (key === 'Enter' || key === ' ') {
          e.preventDefault();
          const item = inspectItems[inspectIdx];
          if (!item) return true;
          if (item.kind === 'skill') {
            setSelectedSkillId(item.id);
            setInspectIdx(0);
          } else {
            setInspectFocused(false);
            onOpenProject?.(item.project);
          }
          return true;
        }
      }

      // Swallow h/l or other keys while inspecting so the background list doesn't move
      if (key === 'h' || key === 'l' || key === 'ArrowLeft' || key === 'ArrowRight') {
        e.preventDefault();
        return true;
      }

      return false;
    }

    // 2. Enter inspect mode when a skill is selected
    if ((key === 'i' || key === 'I') && selectedSkill) {
      e.preventDefault();
      setInspectFocused(true);
      setInspectIdx(0);
      return true;
    }

    // 3. 2-column grid navigation (only when NOT in InspectCard)
    if (
      key === 'j' ||
      key === 'l' ||
      key === 'ArrowDown' ||
      key === 'ArrowRight' ||
      key === 'k' ||
      key === 'h' ||
      key === 'ArrowUp' ||
      key === 'ArrowLeft'
    ) {
      if (visibleSkills.length === 0) return false;
      e.preventDefault();

      const step =
        key === 'j' || key === 'ArrowDown'
          ? 2
          : key === 'k' || key === 'ArrowUp'
            ? -2
            : key === 'l' || key === 'ArrowRight'
              ? 1
              : -1;

      const currentIdx = visibleSkills.findIndex((s) => s.id === selectedSkillId);
      const nextIdx =
        currentIdx === -1
          ? step > 0
            ? 0
            : visibleSkills.length - 1
          : (currentIdx + step + visibleSkills.length) % visibleSkills.length;

      setSelectedSkillId(visibleSkills[nextIdx].id);
      setInspectFocused(false);
      return true;
    }

    // Tab / Shift+Tab -> cycle domain filters
    if (key === 'Tab') {
      e.preventDefault();
      const step = e.shiftKey ? -1 : 1;
      const currentIdx = domainOrder.indexOf(activeDomain);
      const nextIdx = (currentIdx + step + domainOrder.length) % domainOrder.length;

      setActiveDomain(domainOrder[nextIdx]);
      setSelectedSkillId(null);
      setInspectFocused(false);
      return true;
    }

    // Esc -> clear selection first, then reset filter to 'all'
    if (key === 'Escape') {
      if (selectedSkillId) {
        setSelectedSkillId(null);
        setInspectFocused(false);
        return true;
      }
      if (activeDomain !== 'all') {
        setActiveDomain('all');
        return true;
      }
    }

    return false;
  });

  return (
    <section
      id="skills"
      className="section-container flex min-h-[calc(100vh-3rem)] flex-col"
    >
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
        <div className="hidden flex-wrap items-center gap-4 font-mono text-[14px] lg:flex">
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
              isFocused={inspectFocused}
              focusedIndex={inspectIdx}
              onFocusIndexChange={setInspectIdx}
              onSelectSkill={(id) => {
                setSelectedSkillId(id);
                setInspectIdx(0);
              }}
              onOpenProject={onOpenProject}
              onClose={() => {
                setSelectedSkillId(null);
                setInspectFocused(false);
              }}
            />
          </SkillGraph>
        </div>
      </div>
    </section>
  );
}
