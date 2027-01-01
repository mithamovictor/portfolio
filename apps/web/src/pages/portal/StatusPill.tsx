import Box from '@mui/material/Box';

const TONES: Record<string, { light: { fg: string; bg: string }; dark: { fg: string; bg: string } }> = {
  success: {
    light: { fg: '#15803d', bg: 'rgba(34,197,94,0.14)' },
    dark: { fg: '#4ade80', bg: 'rgba(34,197,94,0.16)' },
  },
  warning: {
    light: { fg: '#b45309', bg: 'rgba(245,158,11,0.16)' },
    dark: { fg: '#fbbf24', bg: 'rgba(245,158,11,0.16)' },
  },
  error: {
    light: { fg: '#b91c1c', bg: 'rgba(239,68,68,0.13)' },
    dark: { fg: '#f87171', bg: 'rgba(239,68,68,0.16)' },
  },
  info: {
    light: { fg: '#0369a1', bg: 'rgba(0,178,255,0.15)' },
    dark: { fg: '#7dd3fc', bg: 'rgba(0,178,255,0.14)' },
  },
  primary: {
    light: { fg: '#7c421e', bg: 'rgba(160,90,44,0.12)' },
    dark: { fg: '#dba86e', bg: 'rgba(160,90,44,0.18)' },
  },
  neutral: {
    light: { fg: '#6b7280', bg: 'rgba(107,114,128,0.13)' },
    dark: { fg: '#a1a1aa', bg: 'rgba(161,161,170,0.12)' },
  },
};

const STATUS_TONE: Record<string, keyof typeof TONES> = {
  paid: 'success',
  pending: 'warning',
  failed: 'error',
  used: 'neutral',
  unused: 'info',
  new: 'primary',
  read: 'neutral',
  unread: 'primary',
};

/** Semantic status pill with light/dark-aware colors. */
export function StatusPill({ value }: { value: unknown }) {
  const raw = String(value ?? '—');
  const key = raw.toLowerCase().replace(/\s+/g, '_');
  const tone = TONES[STATUS_TONE[key] ?? 'neutral'];
  return (
    <Box
      component="span"
      sx={{
        px: 1,
        py: 0.25,
        borderRadius: '10px',
        fontSize: '0.72rem',
        fontWeight: 600,
        color: tone.light.fg,
        bgcolor: tone.light.bg,
        textTransform: 'capitalize',
        whiteSpace: 'nowrap',
        display: 'inline-block',
        lineHeight: 1.6,
        '[data-theme="dark"] &': { color: tone.dark.fg, bgcolor: tone.dark.bg },
      }}
    >
      {raw}
    </Box>
  );
}
