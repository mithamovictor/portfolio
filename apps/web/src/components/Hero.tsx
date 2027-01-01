'use client';

import { FC, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
// import TimelineIcon from '@mui/icons-material/Timeline';
import Socials from '@/components/Socials';
import NavButton from '@/components/NavButton';
import Terminal from '@/components/Terminal';
import { get } from '@/lib/api';
import type { ISiteContent } from '@/lib/types';

/**
 * Homepage hero — big typographic statement (tamalsen.dev style),
 * with CTAs for booking and the experience timeline.
 * All copy comes from the SiteContent document (GET /api/content) so it
 * can be edited from the portal.
 */
const Hero: FC = () => {
  const [content, setContent] = useState<ISiteContent | null>(null);

  useEffect(() => {
    get<{ content: ISiteContent | null }>('/content')
      .then((d) => setContent(d.content))
      .catch(() => {});
  }, []);

  return (
    <Box
      component="section"
      className="dot-grid"
      sx={{ py: { xs: 4, sm: 6, lg: 8 }, minHeight: '80vh', display: 'flex', alignItems: 'center' }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={6} sx={{ alignItems: 'center' }}>
          <Grid size={{ xs: 12, lg: 8 }}>
            <Stack spacing={2.5}>
              {/* Mono overline — developer-portfolio signature */}
              <Typography
                variant="overline"
                color="primary.main"
                className="animate__animated animate__fadeInDown"
                style={{ animationDelay: '0.1s' }}
              >
                {'//'} Java Backend Engineer & Full-Stack Developer
              </Typography>

              <Typography
                variant="h1"
                className="animate__animated animate__fadeInUp"
                style={{ animationDelay: '0.25s' }}
                sx={{
                  fontSize: { xs: '2rem', sm: '2.8rem', lg: '3.4rem' },
                  lineHeight: 1.08,
                  fontWeight: 800,
                  letterSpacing: '-2px',
                }}
              >
                {content?.heroTitle ?? 'Building reliable, scalable business applications'}
              </Typography>

              <Typography
                color="text.secondary"
                className="animate__animated animate__fadeInUp"
                style={{ animationDelay: '0.4s' }}
                sx={{ fontSize: '1rem', maxWidth: 620, lineHeight: 1.7 }}
              >
                {content?.heroSubtitle ?? ''}
              </Typography>

              {/* Primary CTAs */}
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                className="animate__animated animate__fadeInUp"
                style={{ animationDelay: '0.55s' }}
                sx={{ pt: 1 }}
              >
                <NavButton
                  href="/contact"
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForwardIcon />}
                  sx={{ px: 4, py: 1.5, fontSize: '1rem', boxShadow: '0 8px 20px rgba(160,90,44,0.3)' }}
                >
                  Book a Consultation
                </NavButton>
                {/* Temporarily hidden with the experience section
                <NavButton
                  href="/#experience"
                  variant="outlined"
                  size="large"
                  startIcon={<TimelineIcon />}
                  sx={{
                    px: 4,
                    py: 1.5,
                    fontSize: '1rem',
                    borderColor: 'grey.500',
                    color: 'text.primary',
                    bgcolor: 'background.paper',
                    '&:hover': { borderColor: '#a05a2c', color: '#a05a2c' },
                  }}
                >
                  View Experience
                </NavButton>
                */}
              </Stack>

              {/* Social proof links */}
              <Box className="animate__animated animate__fadeIn" style={{ animationDelay: '0.8s' }}>
                <Socials github={content?.github} linkedin={content?.linkedin} />
              </Box>
            </Stack>
          </Grid>

          {/* Right column — lightweight terminal-style card (desktop only) */}
          <Grid
            size={{ xs: 12, lg: 4 }}
            className="animate__animated animate__fadeInRight"
            style={{ animationDelay: '0.5s' }}
          >
            <Box
              sx={{
                bgcolor: '#161616',
                borderRadius: 3,
                p: 3,
                fontFamily: '"Roboto Mono", monospace',
                fontSize: '0.85rem',
                color: '#e7e7e7',
                boxShadow: '0 24px 48px rgba(14,14,14,0.25)',
              }}
            >
              {/* Lines type out sequentially via the custom Terminal typewriter */}
              <Terminal />
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default Hero;
