'use client';

import { FC } from 'react';
import Grid from '@mui/material/Grid';
import PortfolioItem from '@/app/components/PortfolioItem';
import { IProject } from '@/lib/models';

/**
 * Responsive project grid. Receives already-fetched projects from a
 * server component — keeps DB access out of the client bundle.
 */
const PortfolioList: FC<{ items: IProject[] }> = ({ items }) => (
  <Grid container spacing={3}>
    {items.map((item) => (
      <Grid key={item._id?.toString() ?? item.title} size={{ xs: 12, md: 6 }}>
        <PortfolioItem {...item} />
      </Grid>
    ))}
  </Grid>
);

export default PortfolioList;
