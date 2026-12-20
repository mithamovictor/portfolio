import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import HomeIcon from '@mui/icons-material/Home';
import NavButton from '@/app/components/NavButton';
import Terminal, { type TerminalLine } from '@/app/components/Terminal';

// Module-level so the client component sees a stable `lines` reference.
const NOT_FOUND_LINES: TerminalLine[] = [
  { text: '$ cd ~', color: '#f0523d' },
  { text: '$ ls', color: '#f0523d' },
  { text: '404: page_not_found', color: '#e7e7e7' },
  { text: '$ cd ~ && make resume', color: '#797979' },
];

/**
 * Custom 404 — on-brand terminal-flavoured error page.
 * Rendered by Next.js for any unmatched route (and not-found() calls).
 * Uses theme tokens so it works in light and dark mode.
 */
export default function NotFound() {
  return (
    <Box
      component="section"
      className="dot-grid"
      sx={{ minHeight: '75vh', display: 'flex', alignItems: 'center', py: { xs: 8, md: 12 } }}
    >
      <Container maxWidth="md">
        <Stack spacing={3} sx={{ textAlign: 'center', alignItems: 'center' }}>
          {/* Mono overline — developer-portfolio signature */}
          <Typography
            variant="overline"
            color="primary.main"
            className="animate__animated animate__fadeInDown"
            style={{ animationDelay: '0.1s' }}
          >
            {'//'} error_404 · page_not_found
          </Typography>

          {/* Giant status code */}
          <Typography
            className="animate__animated animate__zoomIn"
            style={{ animationDelay: '0.25s' }}
            sx={{
              fontSize: { xs: '5rem', md: '8rem' },
              fontWeight: 800,
              lineHeight: 1,
              letterSpacing: '-4px',
              color: 'text.primary',
              fontFamily: '"Roboto Mono", monospace',
            }}
          >
            404
          </Typography>

          <Typography
            variant="h5"
            className="animate__animated animate__fadeInUp"
            style={{ animationDelay: '0.45s' }}
            sx={{ fontWeight: 700 }}
          >
            This page took an early exit.
          </Typography>
          <Typography
            color="text.secondary"
            className="animate__animated animate__fadeInUp"
            style={{ animationDelay: '0.6s' }}
            sx={{ maxWidth: 480, lineHeight: 1.7 }}
          >
            The URL doesn&apos;t match anything in the portfolio — it may have moved, or the link is broken. Let&apos;s
            get you back on track.
          </Typography>

          {/* Terminal-style hint */}
          <Box
            className="animate__animated animate__fadeIn"
            style={{ animationDelay: '0.75s' }}
            sx={{
              fontFamily: '"Roboto Mono", monospace',
              fontSize: '0.85rem',
              color: 'text.secondary',
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
              px: 2,
              py: 1.5,
            }}
          >
            <Terminal lines={NOT_FOUND_LINES} startDelay={900} />
          </Box>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            className="animate__animated animate__fadeInUp"
            style={{ animationDelay: '0.9s' }}
            sx={{ pt: 1 }}
          >
            <NavButton
              href="/"
              variant="contained"
              size="large"
              startIcon={<HomeIcon />}
              sx={{ px: 4, boxShadow: '0 8px 20px rgba(240,82,61,0.3)' }}
            >
              Back to Home
            </NavButton>
            <Button
              component="a"
              href="/contact"
              variant="outlined"
              size="large"
              startIcon={<ArrowBackIcon sx={{ transform: 'rotate(180deg)' }} />}
              sx={{ px: 4, borderColor: 'grey.500', color: 'text.primary', bgcolor: 'background.paper' }}
            >
              Get in Touch
            </Button>
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}
