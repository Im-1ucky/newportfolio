import { PROJECTS, type Project } from '@/data/projects';
import { SKILLS, SKILL_DOMAINS, type Skill, type SkillDomainId } from '@/data/skills';

const norm = (s: string) => s.toLowerCase().trim();

export interface EnrichedSkill extends Skill {
  projects: Project[];
}

export interface GraphNode {
  id: string;
  label: string;
  kind: 'domain' | 'skill';
  domain: SkillDomainId;
  color: string;
  /** Resting anchor coordinates in SVG viewBox space */
  homeX: number;
  homeY: number;
  projectCount: number;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  kind: 'hub' | 'related';
}

export interface SkillGraphData {
  width: number;
  height: number;
  nodes: GraphNode[];
  edges: GraphEdge[];
  skillsById: Record<string, EnrichedSkill>;
  skillsByDomain: Record<SkillDomainId, EnrichedSkill[]>;
}

const matchesSkill = (tech: string, skill: Skill): boolean => {
  const t = norm(tech);
  const keys = [skill.id, skill.label, ...(skill.aliases ?? [])].map(norm);
  return keys.some((k) => t === k || (k.length > 2 && t.includes(k)));
};

export function buildSkillGraph(): SkillGraphData {
  const width = 1080;
  const height = 700;
  const cx = width / 2;
  const cy = height / 2;
  const round = (n: number) => Math.round(n * 100) / 100;

  const skillsById: Record<string, EnrichedSkill> = {};
  const skillsByDomain = {} as Record<SkillDomainId, EnrichedSkill[]>;

  for (const domain of SKILL_DOMAINS) {
    skillsByDomain[domain.id] = [];
  }

  for (const skill of SKILLS) {
    const projects = PROJECTS.filter((p) =>
      p.stack.some((tech) => matchesSkill(tech, skill))
    );
    const enriched: EnrichedSkill = { ...skill, projects };
    skillsById[skill.id] = enriched;
    skillsByDomain[skill.domain].push(enriched);
  }

  // Dev-only safety net for unmatched project.stack tags (e.g. LangChain)
  if (process.env.NODE_ENV === 'development') {
    const unmatched = new Set<string>();
    for (const project of PROJECTS) {
      for (const tech of project.stack) {
        if (!SKILLS.some((s) => matchesSkill(tech, s))) {
          unmatched.add(tech);
        }
      }
    }
    if (unmatched.size > 0) {
      console.warn(
        '[skillGraph] Unmatched project.stack tags (add to src/data/skills.ts if you want them graphed):',
        Array.from(unmatched)
      );
    }
  }

  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  const edgeSet = new Set<string>();

  const addEdge = (a: string, b: string, kind: 'hub' | 'related') => {
    const key = a < b ? `${a}::${b}::${kind}` : `${b}::${a}::${kind}`;
    if (edgeSet.has(key)) return;
    edgeSet.add(key);
    edges.push({ id: key, source: a, target: b, kind });
  };

  const hubAnchors: Record<
    SkillDomainId,
    { x: number; y: number; startAngle: number; spread: number; radius: number }
  > = {
    // Center
    languages: { x: 470, y: 350, startAngle: -Math.PI * 0.5, spread: Math.PI * 1.70, radius: 100 },
    // Top
    frontend: { x: 540, y: 115, startAngle: -Math.PI * 0.5, spread: Math.PI * 0.9, radius: 100 },
    // Right top
    backend: { x: 870, y: 190, startAngle: -Math.PI * 0.20, spread: Math.PI * 0.70, radius: 100 },
    // Right middle
    databases: { x: 890, y: 420, startAngle: 0.0, spread: Math.PI * 0.80, radius: 100 },
    // Bottom right (formerly Systems & DevOps — plenty of room for 2 nodes)
    android: { x: 690, y: 585, startAngle: Math.PI * 0.15, spread: Math.PI * 0.55, radius: 98 },
    // Bottom left
    ai: { x: 250, y: 550, startAngle: Math.PI * 0.5, spread: Math.PI * 0.95, radius: 108 },
    // Top left (formerly Android — open space for 6 nodes fanned outward/up/left)
    systems: { x: 215, y: 205, startAngle: -Math.PI * 0.85, spread: Math.PI * 1.25, radius: 110 },
  };

  SKILL_DOMAINS.forEach((domain) => {
    const hubId = `domain:${domain.id}`;
    const anchor = hubAnchors[domain.id];
    const hx = anchor?.x ?? cx;
    const hy = anchor?.y ?? cy;

    nodes.push({
      id: hubId,
      label: `[${domain.shortLabel}]`,
      kind: 'domain',
      domain: domain.id,
      color: domain.color,
      homeX: hx,
      homeY: hy,
      projectCount: skillsByDomain[domain.id].reduce((n, s) => n + s.projects.length, 0),
    });

    const domainSkills = skillsByDomain[domain.id];
    const count = domainSkills.length;
    const startAngle = anchor?.startAngle ?? 0;
    const spread = anchor?.spread ?? Math.PI * 1.2;
    const orbitRadius = anchor?.radius ?? 112;

    domainSkills.forEach((skill, sIdx) => {
      const offset = count === 1 ? 0 : (sIdx / (count - 1) - 0.5) * spread;
      const sAngle = startAngle + offset;
      const sx = hx + Math.cos(sAngle) * orbitRadius;
      const sy = hy + Math.sin(sAngle) * orbitRadius;

      nodes.push({
        id: skill.id,
        label: skill.label,
        kind: 'skill',
        domain: domain.id,
        color: domain.color,
        homeX: round(Math.max(95, Math.min(width - 95, sx))),
        homeY: round(Math.max(54, Math.min(height - 54, sy))),
        projectCount: skill.projects.length,
      });

      addEdge(hubId, skill.id, 'hub');
    });
  });

  // Add cross-domain & intra-domain related edges
  for (const skill of SKILLS) {
    if (!skill.related) continue;
    for (const targetId of skill.related) {
      if (skillsById[targetId]) {
        addEdge(skill.id, targetId, 'related');
      }
    }
  }

  return { width, height, nodes, edges, skillsById, skillsByDomain };
}
