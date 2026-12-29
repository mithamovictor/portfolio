'use client';

import { FC } from 'react';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import PortfolioItem from '@/app/components/PortfolioItem';
import Reveal from '@/app/components/Reveal';
import type { IProject } from '@/lib/models';

/**
 * Project list — vertical rows of image + details, alternating sides
 * (first item has the image on the left). Receives already-fetched
 * projects from a server component — keeps DB access out of the client
 * bundle. Used on the homepage (last 4) and /projects (all, paginated).
 */
const PortfolioList: FC<{ items: IProject[] }> = ({ items }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    {items.map((item, i) => (
      <Reveal key={item._id?.toString() ?? item.title} delay={Math.min(i, 8) * 80}>
        {i > 0 && <Divider sx={{ my: 1 }} />}
        <Box sx={{ py: { xs: 2.5, sm: 4 } }}>
          <PortfolioItem {...item} flip={i % 2 === 1} />
        </Box>
      </Reveal>
    ))}
  </Box>
);

export default PortfolioList;
