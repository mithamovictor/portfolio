'use client';

import { useLocation } from 'react-router-dom';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Typography from '@mui/material/Typography';
import { RouterLink } from '@/components/RouterLink';

const sectionLabels: Record<string, string> = {
  content: 'Site Content',
  projects: 'Projects',
  messages: 'Messages',
  downloads: 'Sales & Downloads',
  profile: 'Profile',
};

export function PageCrumbs() {
  const pathname = useLocation().pathname;
  const segments = pathname
    .replace(/^\/portal\/?/, '')
    .split('/')
    .filter(Boolean);
  const crumbs = [
    { label: 'Dashboard', href: '/portal' },
    ...segments.map((segment, index) => {
      const isLast = index === segments.length - 1;
      const label = sectionLabels[segment] || segment;
      const href = `/portal/${segments.slice(0, index + 1).join('/')}`;
      return { label, href, isLast };
    }),
  ];
  if (crumbs.length <= 1) return null;
  return (
    <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 0.5 }}>
      {crumbs.map((crumb, index) =>
        index === crumbs.length - 1 ? (
          <Typography key={crumb.href} variant="body2" sx={{ color: 'primary.main', fontWeight: 700 }}>
            {crumb.label}
          </Typography>
        ) : (
          <Typography
            key={crumb.href}
            component={RouterLink}
            href={crumb.href}
            variant="body2"
            sx={{ color: 'text.secondary', textDecoration: 'none', '&:hover': { color: 'text.primary' } }}
          >
            {crumb.label}
          </Typography>
        ),
      )}
    </Breadcrumbs>
  );
}
