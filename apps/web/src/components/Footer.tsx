'use client';

import { FC } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import GitHubIcon from '@mui/icons-material/GitHub';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import CoffeeIcon from '@mui/icons-material/Coffee';
import { RouterLink } from '@/components/RouterLink';

/**
 * Site footer — branding, quick links and socials.
 */
const Footer: FC = () => {
  const year = new Date().getFullYear();
  return (
    <Box component="footer" sx={{ borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', py: 6 }}>
      <Container maxWidth="lg">
        <Grid container spacing={4} sx={{ alignItems: 'flex-start' }}>
          <Grid size={{ xs: 12, md: 5 }}>
            {/* Site logo — same asset as the header brand */}
            <img
              src="/images/logo/logo_flush.webp"
              alt="Victor Mithamo"
              loading="lazy"
              width={1344}
              height={756}
              style={{ height: 41, width: 'auto', display: 'block', marginBottom: 12 }}
            />
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 340, lineHeight: 1.7 }}>
              Java backend engineer and full-stack developer. Building reliable, scalable business applications —
              payments, microservices and modern web.
            </Typography>
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <Typography variant="overline" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
              Explore
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Link component={RouterLink} href="/projects" underline="hover" color="text.primary">
                Projects
              </Link>
              <Link component={RouterLink} href="/posts" underline="hover" color="text.primary">
                Blog
              </Link>
              <Link component={RouterLink} href="/download" underline="hover" color="text.primary">
                Code Downloads
              </Link>
              <Link component={RouterLink} href="/contact" underline="hover" color="text.primary">
                Contact
              </Link>
              <Link component={RouterLink} href="/portal/login" underline="hover" color="text.primary">
                Login
              </Link>
            </Box>
          </Grid>
          <Grid size={{ xs: 6, md: 4 }}>
            <Typography variant="overline" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
              Connect
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
              <Link
                href="https://github.com/mithamovictor"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                sx={{ color: 'text.primary', '&:hover': { color: 'primary.main' } }}
              >
                <GitHubIcon />
              </Link>
              <Link
                href="https://www.linkedin.com/in/mithamovictor/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                sx={{ color: 'text.primary', '&:hover': { color: 'primary.main' } }}
              >
                <LinkedInIcon />
              </Link>
              <Link
                href="https://buymeacoffee.com/mithamovictor"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Buy me a coffee"
                sx={{
                  color: 'text.primary',
                  '&:hover': { color: 'primary.main' },
                  display: 'inline-flex',
                  alignItems: 'center',
                }}
              >
                <CoffeeIcon />
              </Link>
            </Box>
            <Typography variant="body2" color="text.secondary">
              &copy; {year} Victor Mithamo. All rights reserved.
            </Typography>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default Footer;
