import { FC } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Reveal from '@/app/components/Reveal';
import type { ISiteContent } from '@/lib/models';

/**
 * Stats strip — numbers are editable from the portal (SiteContent.stats).
 */
const Stats: FC<{ stats: ISiteContent['stats'] }> = ({ stats }) => (
  <Box
    component="section"
    sx={{
      py: { xs: 5, md: 7 },
      borderTop: '1px solid',
      borderBottom: '1px solid',
      borderColor: 'divider',
      bgcolor: 'background.paper',
    }}
  >
    <Container maxWidth="lg">
      <Grid container spacing={{ xs: 4, md: 2 }} sx={{ justifyContent: 'space-between' }}>
        {stats.map((stat, i) => (
          <Grid key={i} size={{ xs: 12, sm: 4 }}>
            <Reveal delay={i * 120} style={{ height: '100%' }}>
              <Box
                sx={{
                  textAlign: { xs: 'center', sm: 'left' },
                  borderLeft: { sm: i === 0 ? 'none' : '1px solid' },
                  borderLeftColor: { sm: 'divider' },
                  pl: { sm: i === 0 ? 0 : 4 },
                }}
              >
                <Typography variant="h2" sx={{ fontWeight: 800, color: 'primary.main', lineHeight: 1, mb: 0.5 }}>
                  {stat.value}
                </Typography>
                <Typography variant="overline" color="text.secondary">
                  {stat.label}
                </Typography>
              </Box>
            </Reveal>
          </Grid>
        ))}
      </Grid>
    </Container>
  </Box>
);

export default Stats;
