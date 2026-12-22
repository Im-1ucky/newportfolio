'use client';

import { useCallback, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { Project } from '@/data/projects';
import Projects from '@/sections/Projects/Projects';
import { Skills } from '@/sections/Skills/Skills';

export function PortfolioSections() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [requestedProject, setRequestedProject] = useState<Project | null>(null);

  const handleOpenProject = useCallback(
    (project: Project) => {
      setRequestedProject(project);
      const params = new URLSearchParams(searchParams.toString());
      params.set('project', project.slug);
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
      // document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
    },
    [pathname, router, searchParams]
  );

  return (
    <>
      <Skills onOpenProject={handleOpenProject} />
      <Projects
        externalProject={requestedProject}
        onExternalProjectHandled={() => setRequestedProject(null)}
      />
    </>
  );
}
