'use client';

import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';

/**
 * Full-screen loading overlay — covers the app until the browser fires
 * `window.load` (all images, fonts and stylesheets finished). A safety
 * timeout guarantees the overlay never gets stuck if `load` never fires.
 */
export default function PageLoader() {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (document.readyState === 'complete') {
      setLoaded(true);
      return;
    }
    const onLoad = () => setLoaded(true);
    window.addEventListener('load', onLoad);
    const safety = window.setTimeout(() => setLoaded(true), 10_000);
    return () => {
      window.removeEventListener('load', onLoad);
      window.clearTimeout(safety);
    };
  }, []);

  if (loaded) return null;

  return (
    <Box
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: (theme) => theme.zIndex.modal + 1,
        display: 'grid',
        placeItems: 'center',
        bgcolor: 'background.default',
      }}
    >
      <CircularProgress size={44} thickness={4} />
    </Box>
  );
}
