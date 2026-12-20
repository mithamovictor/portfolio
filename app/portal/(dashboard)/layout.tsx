import { FC, ReactNode } from 'react';
import { redirect } from 'next/navigation';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import PortalNav from '@/app/portal/(dashboard)/PortalNav';
import InactivityLogout from '@/app/portal/(dashboard)/InactivityLogout';
import { getSession } from '@/lib/auth';

/**
 * Dashboard layout for /portal/* — verifies the JWT session server-side
 * and renders the sidebar navigation. Unauthenticated users are bounced
 * to /portal/login (middleware also enforces this at the edge).
 */
const PortalLayout: FC<{ children: ReactNode }> = async ({ children }) => {
  const session = await getSession();
  if (!session) redirect('/portal/login');

  // Idle timeout in ms — configured via INACTIVITY_TIMEOUT_MS in .env
  const timeoutMs = Number(process.env.INACTIVITY_TIMEOUT_MS) || 60_000;

  return (
    <Box sx={{ py: { xs: 4, md: 6 }, minHeight: '70vh' }}>
      <Container maxWidth="lg">
        <Box sx={{ display: 'flex', gap: 4, flexDirection: { xs: 'column', md: 'row' } }}>
          <PortalNav email={session.email} />
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>{children}</Box>
        </Box>
      </Container>
      {/* Client-side inactivity watchdog — signs out after `timeoutMs` idle */}
      <InactivityLogout timeoutMs={timeoutMs} />
    </Box>
  );
};

export default PortalLayout;
