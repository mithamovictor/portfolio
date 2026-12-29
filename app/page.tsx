import { FC } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Hero from '@/app/components/Hero';
import Stats from '@/app/components/Stats';
import Services from '@/app/components/Services';
import PortfolioList from '@/app/components/PortfolioList';
import PostsList from '@/app/components/PostsList';
import Experience from '@/app/components/Experience';
import SectionHeading from '@/app/components/SectionHeading';
import NavButton from '@/app/components/NavButton';
import Reveal from '@/app/components/Reveal';
import { getSiteContent } from '@/lib/content';
import { getProjects } from '@/lib/projects';

// DB + dev.to driven — must render per request. Prerendering at Docker
// build time has no DATABASE_URL/DEV_TO_API_KEY, which baked in empty
// projects and posts.
export const dynamic = 'force-dynamic';

/**
 * Homepage — single scrolling page in the tamalsen.dev style:
 * hero → stats → services → featured work → blog → CTA.
 * All content is fetched server-side from Postgres / dev.to.
 */
const Home: FC = async () => {
  // Fetch content and the 4 most recent projects (by year) in parallel
  const [content, projects] = await Promise.all([getSiteContent(), getProjects({ recent: true, limit: 4 })]);

  return (
    <>
      <Hero />
      <Stats stats={content.stats} />
      <Services services={content.services} />

      {/* Featured work */}
      <Box
        component="section"
        className="dot-grid"
        sx={{ py: { xs: 8, md: 12 }, borderTop: '1px solid', borderColor: 'divider' }}
      >
        <Container maxWidth="lg">
          <SectionHeading
            label="work"
            title="Projects"
            subtitle="A few things I've designed and built — from payment gateways to health-tech platforms."
          />
          <PortfolioList items={projects} />
          <Reveal delay={200}>
            <Box sx={{ mt: 5 }}>
              <NavButton
                href="/projects"
                variant="outlined"
                endIcon={<ArrowForwardIcon />}
                sx={{
                  borderColor: 'grey.500',
                  color: 'text.primary',
                  bgcolor: 'background.paper',
                  '&:hover': { borderColor: 'primary.main', color: 'primary.main' },
                }}
              >
                View all projects
              </NavButton>
            </Box>
          </Reveal>
        </Container>
      </Box>

      {/* Experience timeline — winding SVG spine with alternating role cards */}
      <Experience />

      <Box className="section-divider" />

      {/* Latest blog posts (dev.to) */}
      <Box component="section" sx={{ py: { xs: 8, md: 12 }, bgcolor: 'background.paper' }}>
        <Container maxWidth="lg">
          <SectionHeading
            label="writing"
            title="From the blog"
            subtitle="Articles and tutorials published on dev.to."
          />
          {/* PostsList is an async server component — renders posts fetched from dev.to */}
          <PostsList limit={4} />
          <Reveal delay={200}>
            <Box sx={{ mt: 5 }}>
              <NavButton
                href="/posts"
                variant="outlined"
                endIcon={<ArrowForwardIcon />}
                sx={{
                  borderColor: 'grey.500',
                  color: 'text.primary',
                  bgcolor: 'background.paper',
                  '&:hover': { borderColor: 'primary.main', color: 'primary.main' },
                }}
              >
                Read all posts
              </NavButton>
            </Box>
          </Reveal>
        </Container>
      </Box>

      {/* Bottom CTA — book via Calendly */}
      <Box component="section" sx={{ py: { xs: 8, md: 12 } }}>
        <Container maxWidth="md">
          <Reveal>
            <Box
              sx={{
                bgcolor: '#161616',
                color: '#f6f6f6',
                borderRadius: 4,
                p: { xs: 4, md: 6 },
                textAlign: 'center',
              }}
            >
              <Typography variant="overline" sx={{ color: '#f0523d' }}>
                {'//'} let&apos;s work together
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, mt: 1.5, mb: 2, color: '#fff' }}>
                Have a project in mind?
              </Typography>
              <Typography color="grey.300" sx={{ mb: 4, maxWidth: 520, mx: 'auto' }}>
                Book a free 30-minute consultation — discuss your idea, get honest technical advice, and a clear path
                forward.
              </Typography>
              <NavButton
                href="/contact"
                variant="contained"
                size="large"
                sx={{ px: 4, bgcolor: '#f0523d', '&:hover': { bgcolor: '#d63e2b' } }}
              >
                Book on Calendly
              </NavButton>
            </Box>
          </Reveal>
        </Container>
      </Box>
    </>
  );
};

export default Home;
