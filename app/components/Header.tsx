'use client';

import { FC, useState } from 'react';
import NextLink from 'next/link';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import Navigation from '@/app/components/Navigation';
import { useThemeMode } from '@/app/ThemeRegistry';

/**
 * Sticky top navigation bar. On mobile the links collapse into a
 * right-side Drawer. Branding uses the "//" mono prefix for the
 * developer-portfolio feel.
 */
const Header: FC = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  // Theme toggle — hidden automatically on /portal (always light there)
  const { isDark, toggleMode, isPortal } = useThemeMode();

  // Drawer close helper — also closes on Escape / backdrop click
  const toggleDrawer = (open: boolean) => () => setIsDrawerOpen(open);

  return (
    <AppBar position="sticky" elevation={0}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ display: 'flex', justifyContent: 'space-between', py: 1 }}>
          {/* Brand — links back to the homepage */}
          <Box component={NextLink} href="/" sx={{ display: 'flex', alignItems: 'baseline', gap: 0.5, textDecoration: 'none' }}>
            <Typography
              component="span"
              sx={{ fontFamily: '"Roboto Mono", monospace', color: 'primary.main', fontWeight: 700 }}
            >
              {'//'}
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary', letterSpacing: '-0.5px' }}>
              victor<span style={{ color: '#f0523d' }}>.</span>mithamo
            </Typography>
          </Box>

          {/* Desktop nav — hidden on small screens */}
          <Box sx={{ display: { xs: 'none', md: 'block' } }}>
            <Navigation />
          </Box>

          {/* Theme toggle — swaps light/dark palette site-wide.
              Hidden on /portal which is pinned to light mode. */}
          {!isPortal && (
            <IconButton
              aria-label={isDark ? 'switch to light theme' : 'switch to dark theme'}
              onClick={toggleMode}
              sx={{ color: 'text.primary' }}
            >
              {isDark ? <LightModeIcon /> : <DarkModeIcon />}
            </IconButton>
          )}

          {/* Mobile hamburger */}
          <IconButton
            aria-label="open menu"
            onClick={toggleDrawer(true)}
            sx={{ display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
        </Toolbar>
      </Container>

      {/* Mobile drawer */}
      <Drawer anchor="right" open={isDrawerOpen} onClose={toggleDrawer(false)}>
        <Box sx={{ width: 280 }} role="presentation">
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}>
            <IconButton onClick={toggleDrawer(false)} aria-label="close menu">
              <CloseIcon />
            </IconButton>
          </Box>
          <Divider />
          <Navigation direction="column" onLinkClick={() => setIsDrawerOpen(false)} />
        </Box>
      </Drawer>
    </AppBar>
  );
};

export default Header;
