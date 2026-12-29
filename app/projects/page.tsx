import { FC } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import PortfolioList from '@/app/components/PortfolioList';
import PaginationBar from '@/app/components/PaginationBar';
import SectionHeading from '@/app/components/SectionHeading';
import { getProjectsPage } from '@/lib/projects';

// DB-driven page — must render per request so portal edits and newly
// seeded projects show up without a rebuild.
export const dynamic = 'force-dynamic';

/**
 * Projects page — every visible project in the database, paginated 10 per
 * page via ?page=N.
 */
const ProjectsPage: FC<{ searchParams: Promise<{ page?: string }> }> = async ({ searchParams }) => {
  const { page: raw } = await searchParams;
  const page = Math.max(1, parseInt(raw ?? '1', 10) || 1);
  const { items, totalPages } = await getProjectsPage(page);

  return (
    <Box sx={{ py: { xs: 6, md: 10 } }}>
      <Container maxWidth="lg">
        <SectionHeading
          label="work"
          title="Projects"
          subtitle="A collection of projects I've built over the years — web apps, payment systems, and everything in between."
        />
        <PortfolioList items={items} />
        <PaginationBar page={page} totalPages={totalPages} basePath="/projects" />
      </Container>
    </Box>
  );
};

export default ProjectsPage;
