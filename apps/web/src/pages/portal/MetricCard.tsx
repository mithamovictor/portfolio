import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

export function MetricCard({
  label,
  value,
  helper,
  icon,
  accent = '#a05a2c',
}: {
  label: string;
  value: ReactNode;
  helper: string;
  icon: ReactNode;
  accent?: string;
}) {
  return (
    <Card
      elevation={0}
      sx={{
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        '&:hover': { transform: 'none', boxShadow: '0 1px 3px rgba(14,14,14,0.06)' },
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: `linear-gradient(90deg, ${accent}, transparent)`,
        },
      }}
    >
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 }, display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: '10px',
            flexShrink: 0,
            display: 'grid',
            placeItems: 'center',
            color: accent,
            bgcolor: `color-mix(in srgb, ${accent} 14%, transparent)`,
          }}
        >
          {icon}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              fontWeight: 700,
              display: 'block',
            }}
          >
            {label}
          </Typography>
          <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
            {value}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {helper}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}
