import { FC } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import PortfolioList from '@/app/components/PortfolioList';
import SectionHeading from '@/app/components/SectionHeading';
import { getProjects } from '@/lib/projects';

/**
 * Full portfolio page — every project in the database (sorted by `order`).
 */
const PortfolioPage: FC = async () => {
  const projects = await getProjects();

  return (
    <Box sx={{ py: { xs: 6, md: 10 } }}>
      <Container maxWidth="lg">
        <SectionHeading
          label="work"
          title="Portfolio"
          subtitle="A collection of projects I've built over the years — web apps, payment systems, and everything in between."
        />
        <PortfolioList items={projects} />
      </Container>
    </Box>
  );
};

export default PortfolioPage;
