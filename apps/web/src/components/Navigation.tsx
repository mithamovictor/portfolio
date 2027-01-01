'use client';

import { FC } from 'react';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import { RouterLink } from '@/components/RouterLink';

/**
 * Primary site navigation. Used both in the desktop AppBar and the
 * mobile Drawer — `direction` controls layout orientation.
 * Items are prefixed with a mono "//" and hover to the coral accent.
 */
interface NavigationProps {
  direction?: 'row' | 'column';
  onLinkClick?: () => void;
}

const links = [
  { label: 'Home', href: '/' },
  // Temporarily hidden with the experience section — restore together
  // { label: 'Experience', href: '/#experience' },
  { label: 'Projects', href: '/projects' },
  { label: 'Blog', href: '/posts' },
  { label: 'Code', href: '/download' },
  { label: 'Contact', href: '/contact' },
];

const Navigation: FC<NavigationProps> = ({ direction = 'row', onLinkClick }) => (
  <Stack
    direction={direction}
    spacing={direction === 'row' ? 3 : 2}
    sx={direction === 'column' ? { px: 3, py: 2, width: '100%' } : undefined}
  >
    {links.map((link) => (
      <Link
        key={link.href}
        component={RouterLink}
        href={link.href}
        underline="hover"
        color="text.primary"
        onClick={onLinkClick}
        sx={{
          fontWeight: 500,
          '&:hover': { color: '#a05a2c' },
        }}
      >
        <Box component="span" sx={{ fontFamily: '"Roboto Mono", monospace', fontSize: '0.85em', mr: 0.4 }}>
          {'//'}
        </Box>
        {link.label}
      </Link>
    ))}
    {/* The /portal login entry is intentionally not linked publicly —
        the admin reaches it by typing /portal/login directly. */}
  </Stack>
);

export default Navigation;
