'use client';

import { FC, useCallback, useEffect, useState } from 'react';
import ProjectsManager from '@/pages/portal/ProjectsManager';
import { get } from '@/lib/api';
import type { IProject } from '@/lib/types';

/**
 * Projects admin page — loads ALL projects (including hidden) via
 * GET /api/projects/manage for the manager.
 */
const ProjectsPage: FC = () => {
  const [projects, setProjects] = useState<IProject[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    get<{ projects: IProject[] }>('/projects/manage')
      .then((d) => setProjects(d.projects))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  if (loading) return null;
  return <ProjectsManager projects={projects} onChanged={load} />;
};

export default ProjectsPage;
