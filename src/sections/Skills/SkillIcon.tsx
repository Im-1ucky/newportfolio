import type { IconType } from 'react-icons';
import {
  SiReact, SiNextdotjs, SiTailwindcss, SiHtml5,
  SiNodedotjs, SiExpress, SiPostgresql, SiSqlite, SiPrisma,
  SiLinux, SiGnubash, SiGit, SiGithubactions, SiDocker, SiTerraform,
  SiPython, SiGo, SiCplusplus, SiKotlin, SiJavascript, SiTypescript,
  SiJetpackcompose, SiN8N, SiClaude,
} from 'react-icons/si';
import { Database, Globe, Bot, Terminal, Sparkles } from 'lucide-react';

const ICON_MAP: Record<string, { Icon: IconType; color: string }> = {
  // Frontend
  html: { Icon: SiHtml5, color: '#e34f26' },
  tailwind: { Icon: SiTailwindcss, color: '#38bdf8' },
  react: { Icon: SiReact, color: '#61dafb' },
  nextjs: { Icon: SiNextdotjs, color: 'currentColor' },
  // Backend
  node: { Icon: SiNodedotjs, color: '#5fa04e' },
  express: { Icon: SiExpress, color: 'currentColor' },
  'rest-api': { Icon: Globe, color: '#22d3ee' },
  // Databases
  postgresql: { Icon: SiPostgresql, color: '#4169e1' },
  sqlite: { Icon: SiSqlite, color: '#003b57' },
  prisma: { Icon: SiPrisma, color: 'currentColor' },
  // Systems & DevOps
  linux: { Icon: SiLinux, color: 'currentColor' },
  bash: { Icon: SiGnubash, color: '#4eaa25' },
  git: { Icon: SiGit, color: '#f05032' },
  'github-actions': { Icon: SiGithubactions, color: '#2088ff' },
  docker: { Icon: SiDocker, color: '#2496ed' },
  terraform: { Icon: SiTerraform, color: '#7b42bc' },
  // AI & Automation
  hermes: { Icon: Bot, color: '#a78bfa' },
  'claude-code': { Icon: SiClaude, color: '#d97757' },
  n8n: { Icon: SiN8N, color: '#ea4b71' },
  omniroute: { Icon: Sparkles, color: '#a78bfa' },
  // Languages
  python: { Icon: SiPython, color: '#3776ab' },
  go: { Icon: SiGo, color: '#00add8' },
  'c-cpp': { Icon: SiCplusplus, color: '#00599c' },
  kotlin: { Icon: SiKotlin, color: '#7f52ff' },
  javascript: { Icon: SiJavascript, color: '#f7df1e' },
  typescript: { Icon: SiTypescript, color: '#3178c6' },
  sql: { Icon: Database, color: '#34d399' },
  // Android
  'jetpack-compose': { Icon: SiJetpackcompose, color: '#4285f4' },
  roomdb: { Icon: Database, color: '#fbbf24' },
};

export function SkillIcon({ id }: { id: string }) {
  const entry = ICON_MAP[id];
  if (!entry) return <Terminal className="h-3.5 w-3.5 shrink-0 text-text-muted" />;
  const { Icon, color } = entry;
  return <Icon className="h-3.5 w-3.5 shrink-0" style={{ color }} />;
}
