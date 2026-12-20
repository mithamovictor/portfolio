import { createTheme, PaletteMode } from '@mui/material/styles';

/**
 * Theme inspired by devonstank.com:
 * - Light: off-white background (#f6f6f6), near-black text, coral primary
 * - Dark: near-black background, off-white text, same coral/blue accents
 * - Poppins typography + Roboto Mono overlines
 *
 * createAppTheme(mode) is called by ThemeRegistry whenever the user toggles
 * the theme; the /portal admin area is always forced to light mode.
 */
export function createAppTheme(mode: PaletteMode) {
  const isDark = mode === 'dark';

  return createTheme({
    palette: {
      mode,
      primary: {
        main: '#f0523d', // coral red — primary accent / CTAs (same in both modes)
        dark: '#d63e2b',
        light: '#f47a68',
        contrastText: '#ffffff',
      },
      secondary: {
        main: '#00b2ff', // bright blue — secondary accent (same in both modes)
        dark: '#0090d6',
        light: '#4dc3ff',
        contrastText: isDark ? '#0e0e0e' : '#0e0e0e',
      },
      background: isDark
        ? {
            default: '#0e1021', // page background — deep navy
            paper: '#1a1e38', // cards / raised surfaces
          }
        : {
            default: '#f6f6f6',
            paper: '#ffffff',
          },
      text: isDark
        ? {
            primary: '#f2f2f2',
            secondary: '#a8a8a8',
          }
        : {
            primary: '#0e0e0e',
            secondary: '#4a5464',
          },
      divider: isDark ? '#2b3050' : '#e7e7e7',
      grey: isDark
        ? {
            50: '#161a30',
            100: '#1e2240',
            200: '#262b4d',
            300: '#3a4066',
            400: '#565d85',
            500: '#797979',
            600: '#a8a8a8',
            700: '#c4c4c4',
            800: '#e0e0e0',
            900: '#f2f2f2',
          }
        : {
            50: '#f6f6f6',
            100: '#ededed',
            200: '#e4e4e4',
            300: '#c4c4c4',
            400: '#afafaf',
            500: '#797979',
            600: '#6e6e6e',
            700: '#4a5464',
            800: '#3e3e3e',
            900: '#272727',
          },
      success: { main: '#2e9e5b' },
      warning: { main: '#e8a13d' },
      error: { main: '#cf2e2e' },
    },
    typography: {
      fontFamily: '"Poppins", "Inter", system-ui, sans-serif',
      h1: { fontWeight: 700, letterSpacing: '-1.5px' },
      h2: { fontWeight: 700, letterSpacing: '-1px' },
      h3: { fontWeight: 600 },
      h4: { fontWeight: 600 },
      h5: { fontWeight: 600 },
      h6: { fontWeight: 600 },
      overline: { letterSpacing: '2px', fontWeight: 600, fontFamily: '"Roboto Mono", monospace' },
      button: { textTransform: 'none', fontWeight: 600 },
      body1: { lineHeight: 1.7 },
    },
    shape: { borderRadius: 12 },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          // Coral-red text selection, matching the accent color
          '::selection': { backgroundColor: 'rgba(240, 82, 61, 0.25)' },
          html: { scrollBehavior: 'smooth' },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 16,
            border: `1px solid ${isDark ? '#2b3050' : '#e7e7e7'}`,
            backgroundImage: 'none',
            boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.4)' : '0 1px 3px rgba(14, 14, 14, 0.06)',
            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: isDark ? '0 12px 32px rgba(0,0,0,0.5)' : '0 12px 32px rgba(14, 14, 14, 0.1)',
            },
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            backgroundColor: isDark ? 'rgba(14, 16, 33, 0.85)' : 'rgba(246, 246, 246, 0.85)',
            backdropFilter: 'blur(12px)',
            color: isDark ? '#f2f2f2' : '#0e0e0e',
            borderBottom: `1px solid ${isDark ? '#2b3050' : '#e7e7e7'}`,
            boxShadow: 'none',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: { borderRadius: 8, padding: '10px 24px' },
        },
        // MUI v9: color/variant combos are styled via `variants`, not styleOverrides
        variants: [
          {
            props: { variant: 'contained', color: 'primary' },
            style: { backgroundColor: '#f0523d', '&:hover': { backgroundColor: '#d63e2b' } },
          },
        ],
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 10,
              backgroundColor: isDark ? '#161a30' : '#ffffff',
              '& fieldset': { borderColor: isDark ? '#2b3050' : '#e7e7e7' },
              '&:hover fieldset': { borderColor: isDark ? '#3a4066' : '#c4c4c4' },
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { fontWeight: 500 },
          colorPrimary: {
            backgroundColor: isDark ? 'rgba(240, 82, 61, 0.18)' : 'rgba(240, 82, 61, 0.1)',
            color: isDark ? '#f47a68' : '#d63e2b',
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          head: { fontWeight: 600, color: isDark ? '#f2f2f2' : '#0e0e0e' },
        },
      },
      MuiTypography: {
        // In dark mode, page/section headings (h1–h4) use the coral accent.
        // Card/item titles (h5–h6) and elements with an explicit sx color
        // keep their own color.
        variants: isDark
          ? (['h1', 'h2', 'h3', 'h4'] as const).map((variant) => ({
              props: { variant },
              style: { color: '#f0523d' },
            }))
          : [],
      },
    },
  });
}
