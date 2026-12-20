'use client';

import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import { PaletteMode } from '@mui/material/styles';
// MUI v9 + Next.js 16 App Router cache provider
import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Toaster } from 'react-hot-toast';
import { createAppTheme } from '@/app/theme';
import { CartProvider } from '@/lib/cart';
import CartButton from '@/app/components/CartButton';

/**
 * Theme mode state + MUI theme provider.
 * - Preference persists in localStorage ('pf-theme') and defaults to the OS
 *   colour scheme on first visit.
 * - `data-theme` on <html> lets globals.css swap textures/dividers.
 * - Dark mode works site-wide including /portal.
 */
interface ThemeModeContextValue {
  mode: PaletteMode;
  toggleMode: () => void;
  isDark: boolean;
  /** True on /portal/* routes (informational — theme is no longer forced). */
  isPortal: boolean;
}

const ThemeModeContext = createContext<ThemeModeContextValue>({
  mode: 'light',
  toggleMode: () => {},
  isDark: false,
  isPortal: false,
});

/** Hook for components that need the current mode / toggle (e.g. Header). */
export const useThemeMode = () => useContext(ThemeModeContext);

const STORAGE_KEY = 'pf-theme';

export default function ThemeRegistry({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isPortal = pathname?.startsWith('/portal');

  // Start light during SSR/first paint to avoid a flash; the effect below
  // applies the stored/system preference before the user can interact.
  const [mode, setMode] = useState<PaletteMode>('light');

  // Hydrate preference from localStorage or the OS preference. Deferred via
  // rAF so the first client render still matches the SSR'd light theme —
  // avoids hydration mismatches and satisfies the no-sync-setState rule.
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === 'dark' || stored === 'light') {
        setMode(stored);
      } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        setMode('dark');
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  // Reflect the effective mode on <html> for globals.css overrides.
  // Dark mode is now supported everywhere, including /portal.
  const effectiveMode: PaletteMode = mode;
  useEffect(() => {
    document.documentElement.dataset.theme = effectiveMode;
  }, [effectiveMode]);

  const toggleMode = useCallback(() => {
    setMode((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      window.localStorage.setItem(STORAGE_KEY, next);
      return next;
    });
  }, []);

  // Rebuild the MUI theme only when the mode actually changes
  const theme = useMemo(() => createAppTheme(effectiveMode), [effectiveMode]);

  const value = useMemo(
    () => ({
      mode: effectiveMode,
      toggleMode,
      isDark: effectiveMode === 'dark',
      isPortal: Boolean(isPortal),
    }),
    [effectiveMode, toggleMode, isPortal],
  );

  return (
    <AppRouterCacheProvider>
      <ThemeModeContext.Provider value={value}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          {/* Cart state wraps the whole app; the floating button is hidden on /portal */}
          <CartProvider>
            {children}
            <CartButton />
          </CartProvider>
          {/* Toast notifications — pinned top-right, coral accent to match theme */}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                borderRadius: 10,
                fontFamily: '"Poppins", system-ui, sans-serif',
                fontSize: '0.9rem',
              },
              success: { iconTheme: { primary: '#f0523d', secondary: '#fff' } },
              error: { iconTheme: { primary: '#cf2e2e', secondary: '#fff' } },
            }}
          />
        </ThemeProvider>
      </ThemeModeContext.Provider>
    </AppRouterCacheProvider>
  );
}
