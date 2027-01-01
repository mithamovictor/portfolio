'use client';

import { FC } from 'react';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { RouterLink } from '@/components/RouterLink';

export interface Crumb {
  label: string;
  href?: string;
}

/** Breadcrumb trail for inner pages — Home is always the root crumb. */
const PageBreadcrumbs: FC<{ items: Crumb[] }> = ({ items }) => (
  <Breadcrumbs
    separator={<NavigateNextIcon sx={{ fontSize: 16, color: 'text.disabled' }} />}
    sx={{ mb: 3 }}
    aria-label="breadcrumb"
  >
    <Link component={RouterLink} href="/" underline="hover" color="text.secondary" sx={{ fontSize: '0.85rem' }}>
      Home
    </Link>
    {items.map((item, i) =>
      item.href ? (
        <Link
          key={i}
          component={RouterLink}
          href={item.href}
          underline="hover"
          color="text.secondary"
          sx={{ fontSize: '0.85rem' }}
        >
          {item.label}
        </Link>
      ) : (
        <Typography key={i} color="text.primary" sx={{ fontSize: '0.85rem', fontWeight: 600 }}>
          {item.label}
        </Typography>
      ),
    )}
  </Breadcrumbs>
);

export default PageBreadcrumbs;
