import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

/**
 * Public site shell — sticky header, routed content, footer.
 * Flex column + min-height keeps the footer pinned to the bottom of the
 * viewport on short pages (no gap below it).
 */
export default function Layout() {
  const location = useLocation();

  // Smooth-scroll to the hash target (e.g. /#experience) after navigation
  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0 });
      return;
    }
    const id = location.hash.slice(1);
    const el = document.getElementById(id);
    if (el) {
      // Wait a tick so the target section has rendered
      const t = window.setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
      return () => window.clearTimeout(t);
    }
  }, [location.pathname, location.hash]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      <Box component="main" sx={{ flexGrow: 1, pt: 9 }}>
        <Outlet />
      </Box>
      <Footer />
    </Box>
  );
}
