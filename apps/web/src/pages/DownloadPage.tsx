'use client';

import { FC, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import DownloadClient from '@/components/DownloadClient';
import SectionHeading from '@/components/SectionHeading';
import PageBreadcrumbs from '@/components/PageBreadcrumbs';
import { get } from '@/lib/api';
import type { IProject } from '@/lib/types';

/**
 * Code download page — lists every project flagged `downloadable`.
 * Free items download directly; paid items go through Paystack and
 * deliver a one-time link by email.
 */
const DownloadPage: FC = () => {
  const [projects, setProjects] = useState<IProject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    get<{ projects: IProject[] }>('/projects?downloadable=true')
      .then((d) => {
        if (!cancelled) setProjects(d.projects.filter((p) => p.codeKey));
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Box sx={{ py: { xs: 4, md: 6 } }}>
      <Container maxWidth="lg">
        <PageBreadcrumbs items={[{ label: 'Code Downloads' }]} />
        <SectionHeading
          label="code"
          title="Download the code"
          subtitle="Production-ready source code from selected projects. Free zips download instantly; premium code is delivered via a secure one-time link after payment."
        />
        {!loading && <DownloadClient projects={projects} />}
      </Container>
    </Box>
  );
};

export default DownloadPage;
