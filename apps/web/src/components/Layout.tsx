import { Outlet } from 'react-router-dom';
import Box from '@mui/material/Box';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

/**
 * Public site shell — sticky header, routed content, footer.
 * Flex column + min-height keeps the footer pinned to the bottom of the
 * viewport on short pages (no gap below it).
 */
export default function Layout() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
      <Header />
      <Box component="main" sx={{ flexGrow: 1 }}>
        <Outlet />
      </Box>
      <Footer />
    </Box>
  );
}
