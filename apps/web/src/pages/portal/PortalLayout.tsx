'use client';

import { FC, useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import AppBar from '@mui/material/AppBar';
import { alpha } from '@mui/material/styles';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import { get } from '@/lib/api';
import { useThemeMode } from '@/ThemeRegistry';
import { SidebarProvider } from './sidebar-context';
import { MobileNav, SideNavPanel } from './SideNav';
import { SidebarToggle } from './SidebarToggle';
import { UserMenu } from './UserMenu';
import { PageCrumbs } from './PageCrumbs';
import { HeaderClock } from './HeaderClock';
import { NotificationBell } from './NotificationBell';
import InactivityLogout from './InactivityLogout';

/**
 * Portal shell — dgmc/portal-style dashboard layout:
 * sticky collapsible sidebar + top app bar (greeting, clock, unread
 * badge, theme toggle, account menu) + breadcrumbs + routed content.
 * Verifies the JWT session via GET /api/auth/session and bounces
 * anonymous users to /portal/login.
 */
const PortalLayout: FC = () => {
  const location = useLocation();
  const { isDark, toggleMode } = useThemeMode();
  const [state, setState] = useState<'loading' | 'authed' | 'anon'>('loading');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [timeoutMs, setTimeoutMs] = useState(60_000);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [session, config, profile] = await Promise.all([
          get<{ authenticated: boolean; email: string }>('/auth/session'),
          get<{ inactivityTimeoutMs: number }>('/config'),
          get<{ name: string; email: string }>('/profile').catch(() => null),
        ]);
        if (cancelled) return;
        setEmail(session.email);
        setName(profile?.name || '');
        setTimeoutMs(config.inactivityTimeoutMs);
        setState('authed');
      } catch {
        if (!cancelled) setState('anon');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (state === 'loading') return null;
  if (state === 'anon') {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/portal/login?next=${next}`} replace />;
  }

  const now = new Date();
  const dayPart = now.getHours() < 12 ? 'morning' : now.getHours() < 17 ? 'afternoon' : 'evening';
  const displayName = name || email.split('@')[0] || 'there';
  const dateLabel = now.toLocaleDateString('en-KE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <Box sx={{ height: '100dvh', bgcolor: 'background.default', display: 'flex', overflow: 'hidden' }}>
      <SidebarProvider>
        <SideNavPanel />
        <Box
          sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}
        >
          <AppBar
            position="static"
            elevation={0}
            sx={{
              bgcolor: (theme) => alpha(theme.palette.background.paper, 0.82),
              backdropFilter: 'blur(14px)',
              WebkitBackdropFilter: 'blur(14px)',
              borderBottom: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Toolbar sx={{ gap: 1.5, minHeight: { xs: 60, md: 68 } }}>
              <SidebarToggle />
              <MobileNav />
              <Box sx={{ display: { xs: 'none', sm: 'block' }, minWidth: 0 }}>
                <Typography
                  variant="subtitle1"
                  sx={{ fontWeight: 700, lineHeight: 1.2, whiteSpace: 'nowrap', color: 'text.primary' }}
                >
                  Good {dayPart}, {displayName}
                </Typography>
                <HeaderClock dateLabel={dateLabel} />
              </Box>
              <Box sx={{ flexGrow: 1 }} />
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <NotificationBell />
                <IconButton aria-label={isDark ? 'switch to light theme' : 'switch to dark theme'} onClick={toggleMode}>
                  {isDark ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}
                </IconButton>
                <UserMenu name={name} email={email} />
              </Stack>
            </Toolbar>
          </AppBar>
          <Container
            maxWidth="xl"
            sx={{
              py: { xs: 3, md: 5 },
              flex: 1,
              minHeight: 0,
              overflowY: 'auto',
              overscrollBehavior: 'contain',
            }}
          >
            <Box component="main">
              <PageCrumbs />
              <Outlet />
            </Box>
          </Container>
          <Box
            component="footer"
            sx={{
              flexShrink: 0,
              px: { xs: 3, md: 5 },
              py: 1.5,
              borderTop: '1px solid',
              borderColor: 'divider',
              bgcolor: (theme) => alpha(theme.palette.background.paper, 0.85),
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
            }}
          >
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', textAlign: 'center' }}>
              © {new Date().getFullYear()} Victor Mithamo. All rights reserved.
            </Typography>
          </Box>
        </Box>
      </SidebarProvider>
      {/* Client-side inactivity watchdog — signs out after `timeoutMs` idle */}
      <InactivityLogout timeoutMs={timeoutMs} />
    </Box>
  );
};

export default PortalLayout;
