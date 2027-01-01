'use client';

import { FC, ReactNode, useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import PortalNav from '@/pages/portal/PortalNav';
import InactivityLogout from '@/pages/portal/InactivityLogout';
import { get } from '@/lib/api';

/**
 * Dashboard layout for /portal/* — verifies the JWT session via
 * GET /api/auth/session and renders the sidebar navigation.
 * Unauthenticated users are bounced to /portal/login.
 */
const PortalLayout: FC = () => {
  const location = useLocation();
  const [state, setState] = useState<'loading' | 'authed' | 'anon'>('loading');
  const [email, setEmail] = useState('');
  const [timeoutMs, setTimeoutMs] = useState(60_000);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [session, config] = await Promise.all([
          get<{ authenticated: boolean; email: string }>('/auth/session'),
          get<{ inactivityTimeoutMs: number }>('/config'),
        ]);
        if (cancelled) return;
        setEmail(session.email);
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

  return (
    <Box sx={{ py: { xs: 4, md: 6 }, minHeight: '100vh' }}>
      <Container maxWidth="lg">
        <Box sx={{ display: 'flex', gap: 4, flexDirection: { xs: 'column', md: 'row' } }}>
          <PortalNav email={email} />
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Outlet />
          </Box>
        </Box>
      </Container>
      {/* Client-side inactivity watchdog — signs out after `timeoutMs` idle */}
      <InactivityLogout timeoutMs={timeoutMs} />
    </Box>
  );
};

export default PortalLayout;
