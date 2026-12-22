import type { ReactNode } from 'react';

interface SectionHeaderProps {
  /** e.g. "~/portfolio/projects/" */
  path: string;
  /** e.g. "all", "fullstack", "languages" */
  flag?: string;
  /** Right-side controls: filter tabs, dropdown, toggle, etc. */
  children?: ReactNode;
}

export function SectionHeader({ path, flag, children }: SectionHeaderProps) {
  return (
    <div className="section-header">
      <div className="flex items-center gap-2 overflow-x-auto whitespace-nowrap font-mono text-lg leading-tight sm:text-xl">
        <span className="font-bold text-text-primary">{path}</span>
        {flag && (
          <span className="hidden font-normal text-text-muted sm:inline">
            --{flag}
          </span>
        )}
      </div>

      {children && <div className="flex items-center">{children}</div>}
    </div>
  );
}
