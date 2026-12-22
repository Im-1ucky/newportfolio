export type SkillDomainId =
  | 'languages'
  | 'frontend'
  | 'backend'
  | 'databases'
  | 'android'
  | 'systems'
  | 'ai';

export interface SkillDomain {
  id: SkillDomainId;
  index: string;
  label: string;
  shortLabel: string;
  color: string;
}

export interface Skill {
  id: string;
  label: string;
  domain: SkillDomainId;
  /** Alternative spellings matched against project.stack */
  aliases?: string[];
  /** Cross-domain or intra-domain skill IDs linked in the graph */
  related?: string[];
  /** Optional short context shown when a skill has 0 linked projects */
  note?: string;
}

export const SKILL_DOMAINS: SkillDomain[] = [
  { id: 'frontend', index: '01', label: 'Frontend', shortLabel: 'FRONTEND', color: '#38bdf8' },
  { id: 'backend', index: '02', label: 'Backend', shortLabel: 'BACKEND', color: '#22d3ee' },
  { id: 'databases', index: '03', label: 'Databases', shortLabel: 'DATABASES', color: '#34d399' },
  { id: 'systems', index: '04', label: 'Systems & DevOps', shortLabel: 'SYSTEMS & DEVOPS', color: '#2dd4bf' },
  { id: 'ai', index: '05', label: 'AI & Automation', shortLabel: 'AI & AUTOMATION', color: '#a78bfa' },
  { id: 'languages', index: '06', label: 'Languages', shortLabel: 'LANGUAGES', color: '#94a3b8' },
  { id: 'android', index: '07', label: 'Android', shortLabel: 'ANDROID', color: '#fbbf24' },
];

export const SKILLS: Skill[] = [
  // 01 / Languages
  {
    id: 'python',
    label: 'Python',
    domain: 'languages',
    related: ['linux'],
    note: 'Scripting & automation',
  },
  {
    id: 'go',
    label: 'Go',
    domain: 'languages',
    aliases: ['Golang'],
    related: ['rest-api', 'docker', 'linux', 'sqlite'],
  },
  {
    id: 'c-cpp',
    label: 'C / C++',
    domain: 'languages',
    aliases: ['C', 'C++'],
    related: [],
    note: 'Systems & DSA',
  },
  {
    id: 'kotlin',
    label: 'Kotlin',
    domain: 'languages',
    related: ['jetpack-compose', 'roomdb'],
  },
  {
    id: 'javascript',
    label: 'JavaScript',
    domain: 'languages',
    aliases: ['JS'],
    related: ['react', 'node', 'typescript'],
  },
  {
    id: 'typescript',
    label: 'TypeScript',
    domain: 'languages',
    aliases: ['TS'],
    related: ['react', 'nextjs', 'node', 'prisma'],
  },
  {
    id: 'sql',
    label: 'SQL',
    domain: 'languages',
    related: ['postgresql', 'sqlite', 'prisma'],
  },

  // 02 / Frontend
  {
    id: 'html',
    label: 'HTML',
    domain: 'frontend',
    aliases: ['HTML5'],
    related: ['css', 'tailwind'],
  },
  {
    id: 'tailwind',
    label: 'Tailwind CSS',
    domain: 'frontend',
    aliases: ['Tailwind'],
    related: ['react', 'nextjs'],
  },
  {
    id: 'react',
    label: 'React.js',
    domain: 'frontend',
    aliases: ['React'],
    related: ['nextjs', 'typescript', 'tailwind', 'rest-api'],
  },
  {
    id: 'nextjs',
    label: 'Next.js',
    domain: 'frontend',
    aliases: ['NextJS', 'Next'],
    related: ['react', 'typescript', 'prisma'],
  },

  // 03 / Backend
  {
    id: 'node',
    label: 'Node.js',
    domain: 'backend',
    aliases: ['Node'],
    related: ['express', 'typescript', 'postgresql'],
  },
  {
    id: 'express',
    label: 'Express',
    domain: 'backend',
    aliases: ['Express.js'],
    related: ['node', 'rest-api', 'prisma'],
  },
  {
    id: 'rest-api',
    label: 'REST API',
    domain: 'backend',
    aliases: ['REST', 'RESTful API'],
    related: ['express', 'go', 'react', 'nextjs'],
  },

  // 04 / Databases
  {
    id: 'postgresql',
    label: 'PostgreSQL',
    domain: 'databases',
    aliases: ['Postgres'],
    related: ['prisma', 'sql', 'express'],
  },
  {
    id: 'sqlite',
    label: 'SQLite',
    domain: 'databases',
    aliases: ['RoomDB'],
    related: ['sql', 'go'],
  },
  {
    id: 'prisma',
    label: 'Prisma',
    domain: 'databases',
    aliases: ['Prisma ORM'],
    related: ['postgresql', 'nextjs', 'typescript'],
  },

  // 05 / Android
  {
    id: 'jetpack-compose',
    label: 'Jetpack Compose',
    domain: 'android',
    aliases: ['Compose'],
    related: ['kotlin', 'roomdb'],
  },
  {
    id: 'roomdb',
    label: 'RoomDB',
    domain: 'android',
    aliases: ['Room'],
    related: ['kotlin', 'sqlite'],
  },

  // 06 / Systems & Infra
  {
    id: 'linux',
    label: 'Linux',
    domain: 'systems',
    aliases: ['Arch Linux', 'Niri', 'Hyprland'],
    related: ['bash', 'docker', 'go', 'python'],
  },
  {
    id: 'bash',
    label: 'Bash / Shell',
    domain: 'systems',
    aliases: ['Bash', 'Shell', 'Zsh'],
    related: ['linux', 'git'],
  },
  {
    id: 'git',
    label: 'Git',
    domain: 'systems',
    related: ['github-actions', 'bash'],
  },
  {
    id: 'github-actions',
    label: 'Actions',
    domain: 'systems',
    aliases: ['CI/CD'],
    related: ['git', 'docker', 'terraform'],
  },
  {
    id: 'docker',
    label: 'Docker',
    domain: 'systems',
    related: ['linux', 'github-actions', 'go'],
  },
  {
    id: 'terraform',
    label: 'Terraform',
    domain: 'systems',
    aliases: ['IaC'],
    related: ['github-actions', 'docker'],
  },

  // 07 / AI & Automation
  {
    id: 'hermes',
    label: 'Hermes',
    domain: 'ai',
    aliases: ['Hermes Agent'],
    related: ['n8n', 'claude-code'],
  },
  {
    id: 'claude-code',
    label: 'Claude Code',
    domain: 'ai',
    related: ['hermes', 'omniroute'],
  },
  {
    id: 'n8n',
    label: 'n8n',
    domain: 'ai',
    related: ['hermes', 'omniroute'],
  },
  {
    id: 'omniroute',
    label: 'OmniRoute',
    domain: 'ai',
    related: ['claude-code'],
  },
];
