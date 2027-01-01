'use client';

import { FC, ReactNode } from 'react';
import Button from '@mui/material/Button';
import { RouterLink } from '@/components/RouterLink';

/**
 * Client wrapper around MUI Button + RouterLink for internal navigation.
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
    component={RouterLink}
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
