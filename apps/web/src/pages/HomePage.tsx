'use client';

import { FC, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Hero from '@/components/Hero';
import Stats from '@/components/Stats';
import Services from '@/components/Services';
import PortfolioList from '@/components/PortfolioList';
import PostsList from '@/components/PostsList';
// Temporarily hidden — restore when the experience section is ready to relaunch
// import Experience from '@/components/Experience';
import SectionHeading from '@/components/SectionHeading';
import NavButton from '@/components/NavButton';
import Reveal from '@/components/Reveal';
import { get } from '@/lib/api';
import type { ISiteContent, IProject, DevToArticle } from '@/lib/types';

/**
 * Homepage — single scrolling page in the tamalsen.dev style:
 * hero → stats → services → featured work → blog → CTA.
 * All content is fetched client-side from the API.
 */
const HomePage: FC = () => {
  const [content, setContent] = useState<ISiteContent | null>(null);
  const [projects, setProjects] = useState<IProject[]>([]);
  const [posts, setPosts] = useState<DevToArticle[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [c, p, b] = await Promise.all([
          get<{ content: ISiteContent | null }>('/content'),
          get<{ projects: IProject[] }>('/projects?recent=true&limit=4'),
          get<{ posts: DevToArticle[] }>('/posts?limit=4'),
        ]);
        if (cancelled) return;
        setContent(c.content);
        setProjects(p.projects);
        setPosts(b.posts);
      } catch {
        /* sections render empty states */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <Hero />
      {content && <Stats stats={content.stats} />}
      {content && <Services services={content.services} />}

      {/* Featured work */}
      <Box
        component="section"
        className="dot-grid"
        sx={{ py: { xs: 6, md: 8 }, borderTop: '1px solid', borderColor: 'divider' }}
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

      {/* Experience timeline — temporarily hidden
      <Experience />
      */}

      <Box className="section-divider" />

      {/* Latest blog posts (dev.to) */}
      <Box component="section" sx={{ py: { xs: 6, md: 8 }, bgcolor: 'background.paper' }}>
        <Container maxWidth="lg">
          <SectionHeading
            label="writing"
            title="From the blog"
            subtitle="Articles and tutorials published on dev.to."
          />
          <PostsList posts={posts} />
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
      <Box component="section" sx={{ py: { xs: 6, md: 8 } }}>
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
              <Typography variant="overline" sx={{ color: '#a05a2c' }}>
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
                sx={{ px: 4, bgcolor: '#a05a2c', '&:hover': { bgcolor: '#7c421e' } }}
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

export default HomePage;
