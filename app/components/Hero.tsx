import { FC } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import TimelineIcon from '@mui/icons-material/Timeline';
import Socials from '@/app/components/Socials';
import NavButton from '@/app/components/NavButton';
import { getSiteContent } from '@/lib/content';

/**
 * Homepage hero — big typographic statement (tamalsen.dev style),
 * with CTAs for booking and the experience timeline.
 * All copy comes from the SiteContent document so it can be edited
 * from the portal.
 */
const Hero: FC = async () => {
  const content = await getSiteContent();

  return (
    <Box
      component="section"
      className="dot-grid"
      sx={{ py: { xs: 8, sm: 12, lg: 16 }, minHeight: '85vh', display: 'flex', alignItems: 'center' }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={6} sx={{ alignItems: 'center' }}>
          <Grid size={{ xs: 12, lg: 8 }}>
            <Stack spacing={3.5}>
              {/* Mono overline — developer-portfolio signature */}
              <Typography variant="overline" color="primary.main">
                {'//'} Java Backend Engineer & Full-Stack Developer
              </Typography>

              <Typography
                variant="h1"
                sx={{
                  fontSize: { xs: '2.4rem', sm: '3.4rem', lg: '4.2rem' },
                  lineHeight: 1.08,
                  fontWeight: 800,
                  letterSpacing: '-2px',
                  color: 'text.primary',
                }}
              >
                {content.heroTitle}
              </Typography>

              <Typography color="text.secondary" sx={{ fontSize: '1.1rem', maxWidth: 620, lineHeight: 1.8 }}>
                {content.heroSubtitle}
              </Typography>

              {/* Primary CTAs */}
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ pt: 1.5 }}>
                <NavButton
                  href="/contact"
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForwardIcon />}
                  sx={{ px: 4, py: 1.5, fontSize: '1rem', boxShadow: '0 8px 20px rgba(240,82,61,0.3)' }}
                >
                  Book a Consultation
                </NavButton>
                <NavButton
                  href="/#experience"
                  variant="outlined"
                  size="large"
                  startIcon={<TimelineIcon />}
                  sx={{ px: 4, py: 1.5, fontSize: '1rem', borderColor: 'grey.500', color: 'text.primary', bgcolor: 'background.paper', '&:hover': { borderColor: '#f0523d', color: '#f0523d' } }}
                >
                  View Experience
                </NavButton>
              </Stack>

              {/* Social proof links */}
              <Socials github={content.github} linkedin={content.linkedin} />
            </Stack>
          </Grid>

          {/* Right column — lightweight terminal-style card (desktop only) */}
          <Grid size={{ xs: 12, lg: 4 }} sx={{ display: { xs: 'none', lg: 'block' } }}>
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
              <Box sx={{ color: '#f0523d', mb: 1.5 }}>$ whoami</Box>
              <Box sx={{ color: '#4dc3ff' }}>victor_mithamo</Box>
              <Box sx={{ color: '#797979', mt: 1.5, mb: 1.5 }}>$ stack --primary</Box>
              <Box>java · spring-boot · microservices</Box>
              <Box>react · next.js · node.js</Box>
              <Box>postgresql · mongodb · redis</Box>
              <Box sx={{ color: '#2e9e5b', mt: 1.5 }}>$ status: open_to_work</Box>
              <Box sx={{ color: '#f6f6f6' }}>
                <Box component="span" sx={{ color: '#f0523d' }}>&gt;</Box> book a call → /contact
              </Box>
              <Box sx={{ color: '#4dc3ff', animation: 'blink 1s step-end infinite', '@keyframes blink': { '50%': { opacity: 0 } } }}>
                ▌
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default Hero;
