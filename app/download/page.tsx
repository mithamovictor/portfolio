import { FC } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import DownloadClient from '@/app/download/DownloadClient';
import SectionHeading from '@/app/components/SectionHeading';
import { getProjects } from '@/lib/projects';

// DB-driven page — must render per request so portal edits show up.
export const dynamic = 'force-dynamic';

/**
 * Code download page — lists every project flagged `downloadable`.
 * Free items download directly; paid items go through Paystack and
 * deliver a one-time link by email.
 */
const DownloadPage: FC = async () => {
  // Only downloadable projects appear here
  const all = await getProjects();
  const projects = all.filter((p) => p.downloadable && p.codeKey);

  return (
    <Box sx={{ py: { xs: 6, md: 10 } }}>
      <Container maxWidth="lg">
        <SectionHeading
          label="code"
          title="Download the code"
          subtitle="Production-ready source code from selected projects. Free zips download instantly; premium code is delivered via a secure one-time link after payment."
        />
        <DownloadClient projects={projects} />
      </Container>
    </Box>
  );
};

export default DownloadPage;
