import { FC } from 'react';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Reveal from '@/app/components/Reveal';

/**
 * Section header used across pages: a mono overline "// label",
 * a bold title, and an optional subtitle — tamalsen.dev style.
 * Reveals via scroll-triggered IntersectionObserver animation.
 */
const SectionHeading: FC<{ title: string; subtitle?: string; label?: string }> = ({ title, subtitle, label }) => (
  <Reveal>
    <Stack spacing={1.5} sx={{ mb: { xs: 4, md: 6 } }}>
      {label && (
        <Typography variant="overline" color="primary.main">
          {'//'} {label}
        </Typography>
      )}
      <Typography variant="h3" component="h2" sx={{ fontWeight: 800, letterSpacing: '-1px' }}>
        {title}
      </Typography>
      {subtitle && (
        <Typography color="text.secondary" sx={{ maxWidth: 640 }}>
          {subtitle}
        </Typography>
      )}
    </Stack>
  </Reveal>
);

export default SectionHeading;
