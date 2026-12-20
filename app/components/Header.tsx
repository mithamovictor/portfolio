'use client';

import { FC, useEffect, useState } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Toolbar from '@mui/material/Toolbar';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import PersonIcon from '@mui/icons-material/Person';
import LogoutIcon from '@mui/icons-material/Logout';
import Image from 'next/image';
import Navigation from '@/app/components/Navigation';
import { useThemeMode } from '@/app/ThemeRegistry';

/**
 * Sticky top navigation bar. On mobile the links collapse into a
 * right-side Drawer. Branding uses the "//" mono prefix for the
 * developer-portfolio feel.
 */
const Header: FC = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  // Theme toggle — available site-wide including /portal
  const { isDark, toggleMode } = useThemeMode();
  const router = useRouter();

  // Portal session — fetched once on mount; controls profile/logout icons
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  useEffect(() => {
    fetch('/api/auth/session')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setSessionEmail(d?.email ?? null))
      .catch(() => {});
  }, []);

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setSessionEmail(null);
    router.push('/portal/login');
    router.refresh();
  };

  // Drawer close helper — also closes on Escape / backdrop click
  const toggleDrawer = (open: boolean) => () => setIsDrawerOpen(open);

  return (
    <AppBar position="sticky" elevation={0}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ display: 'flex', justifyContent: 'space-between', py: 1 }}>
          {/* Brand — logo image links back to the homepage */}
          <Box component={NextLink} href="/" sx={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
            <Image
              src="/images/logo/logo_flush.png"
              alt="Victor Mithamo"
              width={1344}
              height={756}
              priority
              style={{ height: 38, width: 'auto', display: 'block' }}
            />
          </Box>

          {/* Desktop nav — hidden on small screens */}
          <Box sx={{ display: { xs: 'none', md: 'block' } }}>
            <Navigation />
          </Box>

          {/* Logged-in portal controls — profile link + sign out.
              Only rendered when a valid JWT session exists. */}
          {sessionEmail && (
            <>
              <IconButton
                component={NextLink}
                href="/portal/profile"
                aria-label="profile settings"
                title={sessionEmail}
                sx={{ color: 'text.primary' }}
              >
                <PersonIcon />
              </IconButton>
              <IconButton aria-label="sign out" onClick={logout} sx={{ color: 'text.primary' }}>
                <LogoutIcon />
              </IconButton>
            </>
          )}

          {/* Theme toggle — swaps light/dark palette site-wide. */}
          <IconButton
            aria-label={isDark ? 'switch to light theme' : 'switch to dark theme'}
            onClick={toggleMode}
            sx={{ color: 'text.primary' }}
          >
            {isDark ? <LightModeIcon /> : <DarkModeIcon />}
          </IconButton>

          {/* Mobile hamburger */}
          <IconButton aria-label="open menu" onClick={toggleDrawer(true)} sx={{ display: { md: 'none' } }}>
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
