'use client';

import { FC } from 'react';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Pagination from '@mui/material/Pagination';

/**
 * Shared pagination bar — navigates via `?page=N` query param and scrolls
 * back to the top of the page. Renders nothing when there's a single page.
 */
const PaginationBar: FC<{ page: number; totalPages: number; basePath: string }> = ({ page, totalPages, basePath }) => {
  const router = useRouter();

  if (totalPages <= 1) return null;

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', mt: { xs: 4, md: 6 } }}>
      <Pagination
        count={totalPages}
        page={page}
        color="primary"
        onChange={(_, value) => {
          router.push(value === 1 ? basePath : `${basePath}?page=${value}`);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </Box>
  );
};

export default PaginationBar;
