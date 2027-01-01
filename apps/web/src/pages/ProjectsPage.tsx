'use client';

import { FC, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import PortfolioList from '@/components/PortfolioList';
import PaginationBar from '@/components/PaginationBar';
import SectionHeading from '@/components/SectionHeading';
import PageBreadcrumbs from '@/components/PageBreadcrumbs';
import { get } from '@/lib/api';
import type { IProject } from '@/lib/types';

const PER_PAGE = 10;

/**
 * Projects page — every visible project in the database, paginated 10 per
 * page via ?page=N (client-side slicing of the public list).
 */
const ProjectsPage: FC = () => {
  const [searchParams] = useSearchParams();
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10) || 1);
  const [projects, setProjects] = useState<IProject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    get<{ projects: IProject[] }>('/projects')
      .then((d) => {
        if (!cancelled) setProjects(d.projects);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const totalPages = Math.max(1, Math.ceil(projects.length / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const items = projects.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  return (
    <Box sx={{ py: { xs: 4, md: 6 } }}>
      <Container maxWidth="lg">
        <PageBreadcrumbs items={[{ label: 'Projects' }]} />
        <SectionHeading
          label="work"
          title="Projects"
          subtitle="A collection of projects I've built over the years — web apps, payment systems, and everything in between."
        />
        {!loading && <PortfolioList items={items} />}
        <PaginationBar page={safePage} totalPages={totalPages} basePath="/projects" />
      </Container>
    </Box>
  );
};

export default ProjectsPage;
