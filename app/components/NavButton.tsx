'use client';

import { FC, ReactNode } from 'react';
import NextLink from 'next/link';
import Button from '@mui/material/Button';

/**
 * Client wrapper around MUI Button + NextLink. Server components cannot
 * pass the NextLink function component into MUI's `component` prop
 * (functions can't cross the RSC boundary), so interactive buttons that
 * need client-side navigation live here.
 */
const NavButton: FC<{
  href: string;
  children: ReactNode;
  variant?: 'text' | 'outlined' | 'contained';
  size?: 'small' | 'medium' | 'large';
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  sx?: object;
}> = ({ href, children, variant = 'outlined', size = 'medium', startIcon, endIcon, sx }) => (
  <Button
    component={NextLink}
    href={href}
    variant={variant}
    size={size}
    startIcon={startIcon}
    endIcon={endIcon}
    sx={sx}
  >
    {children}
  </Button>
);

export default NavButton;
