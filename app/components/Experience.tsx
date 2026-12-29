'use client';

import { FC, useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import SectionHeading from '@/app/components/SectionHeading';
import Reveal from '@/app/components/Reveal';
import { EXPERIENCE, getDuration, getTotalYears, IExperience } from '@/lib/experience';

/**
 * Experience timeline — layout adapted from the classic CodePen "CSS
 * Timeline" (flowe/OJVmdzB): a central spine with alternating event cards
 * joined by short horizontal ticks and circular year markers.
 *
 * Recoloured to this portfolio's palette (coral #f0523d accent on the
 * light/dark theme surfaces) and animated by scroll position: the spine
 * "grows" downward via scaleY, each tick draws outward, and cards/badges
 * reveal in staggered slices — all driven by one progress value so the
 * whole sequence reverses when scrolling back up.
 */

const ROW_COUNT = EXPERIENCE.length;
const TOTAL_YEARS = getTotalYears();

/** Clamp helper for scroll-progress math. */
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Pull the start year out of a date range like "Aug 2022 – Present". */
const startYear = (dates: string) => dates.match(/\d{4}/)?.[0] ?? '';

interface EntryCardProps {
  entry: IExperience;
  /** 0→1 reveal progress for this row, driven by scroll position. */
  reveal: number;
  /** Horizontal offset (px) — cards slide in from the spine side. */
  x: number;
}

/** Single role card — role, org, dates + tenure, summary, highlights, tags. */
const EntryCard: FC<EntryCardProps> = ({ entry, reveal, x }) => (
  <Box
    sx={{
      position: 'relative',
      bgcolor: 'background.paper',
      border: '1px solid',
      borderColor: 'divider',
      borderRadius: 3,
      p: { xs: 2.5, md: 3 },
      boxShadow: '0 8px 24px rgba(14,14,14,0.05)',
      opacity: reveal,
      transform: `translate(${x}px, ${(1 - reveal) * 28}px)`,
      transition: 'box-shadow 0.3s ease',
      // `translate` is a separate CSS property from `transform`, so the
      // hover lift composes with the scroll-driven transform above.
      '&:hover': {
        boxShadow: '0 16px 40px rgba(14,14,14,0.14)',
        translate: '0 -4px',
      },
    }}
  >
    <Stack spacing={1.25}>
      <Box>
        <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1.05rem', color: 'text.primary' }}>
          {entry.role}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {entry.org} · {entry.location}
        </Typography>
      </Box>
      <Typography
        variant="overline"
        sx={{ color: 'primary.main', fontFamily: '"Roboto Mono", monospace', letterSpacing: 1 }}
      >
        {entry.dates}{' '}
        <Box component="span" sx={{ color: 'text.secondary' }}>
          · {getDuration(entry.dates)}
        </Box>
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
        {entry.summary}
      </Typography>
      <Box component="ul" sx={{ m: 0, pl: 2.25, color: 'text.secondary' }}>
        {entry.highlights.map((h, i) => (
          <Typography key={i} component="li" variant="body2" sx={{ mb: 0.4, lineHeight: 1.6 }}>
            {h}
          </Typography>
        ))}
      </Box>
      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
        {entry.tags.map((t) => (
          <Chip
            key={t}
            label={t}
            size="small"
            variant="outlined"
            sx={{ borderColor: 'divider', color: 'text.secondary', fontSize: '0.72rem', height: 24 }}
          />
        ))}
      </Stack>
    </Stack>
  </Box>
);

interface TimelineRowProps {
  entry: IExperience;
  index: number;
  alignLeft: boolean;
  /** 0→1 scroll progress for the whole section. */
  progress: number;
}

/**
 * One timeline row: [card | spine+marker | card] on desktop,
 * [spine+marker | card] on mobile. The horizontal tick is drawn from the
 * spine toward the card and scales in with this row's reveal slice.
 */
const TimelineRow: FC<TimelineRowProps> = ({ entry, index, alignLeft, progress }) => {
  // Stagger rows along the scroll: row i starts revealing partway through
  // the spine's growth and finishes within a short window.
  const start = 0.08 + (index / ROW_COUNT) * 0.68;
  const reveal = clamp01((progress - start) / 0.14);
  const eased = reveal * reveal * (3 - 2 * reveal); // smoothstep

  // Tick draw progress leads the card slightly so the connector "reaches"
  // the spine just before the card finishes fading in.
  const tickScale = clamp01((progress - start * 0.85) / 0.12);

  // Cards slide in horizontally from the spine: left-side cards start
  // shifted right (+x, toward the spine), right-side cards shifted left.
  const dir = alignLeft ? 1 : -1;
  const x = (1 - eased) * 32 * dir;

  const card = <EntryCard entry={entry} reveal={eased} x={x} />;

  return (
    <Box
      sx={{
        display: 'grid',
        // Mobile: narrow spine column + card column. Desktop: card | spine | card.
        gridTemplateColumns: { xs: '72px 1fr', md: '1fr 80px 1fr' },
        alignItems: 'center',
        columnGap: { xs: 1.5, md: 0 },
        minHeight: { xs: 'auto', md: 250 },
        py: { xs: 1.5, md: 0 },
        position: 'relative',
      }}
    >
      {/* Left card slot — becomes display:contents on mobile so the card
          itself is placed in column 2 by its own gridColumn rule */}
      <Box
        sx={{
          display: { xs: 'contents', md: 'block' },
          gridColumn: { md: 1 },
          justifySelf: 'end',
          width: '100%',
          maxWidth: { md: 560 },
          pr: { md: 4 },
        }}
      >
        {alignLeft && <Box sx={{ gridColumn: { xs: 2, md: 'auto' }, gridRow: 1 }}>{card}</Box>}
      </Box>

      {/* Spine marker — year badge sitting on the central line.
          The spine itself is drawn once at section level (scaleY scrub). */}
      <Box
        sx={{
          gridColumn: { xs: 1, md: 2 },
          gridRow: 1,
          justifySelf: 'center',
          position: 'relative',
          zIndex: 2,
        }}
      >
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            bgcolor: 'background.paper',
            border: '2px solid #f0523d',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: '"Roboto Mono", monospace',
            fontSize: '0.72rem',
            fontWeight: 700,
            color: 'text.primary',
            // Ring matches the page background in both themes
            boxShadow: (t) => `0 0 0 4px ${t.palette.background.default}`,
            opacity: eased,
            transform: `scale(${0.4 + 0.6 * eased})`,
            // "Current role" gets a soft pulsing ring once revealed
            ...(entry.current && {
              '&::after': {
                content: '""',
                position: 'absolute',
                inset: -7,
                borderRadius: '50%',
                border: '2px solid rgba(240,82,61,0.45)',
                opacity: eased,
                animation: 'expPulse 2s ease-out infinite',
                '@keyframes expPulse': {
                  '0%': { transform: 'scale(0.85)', opacity: 1 },
                  '100%': { transform: 'scale(1.25)', opacity: 0 },
                },
              },
            }),
          }}
        >
          {startYear(entry.dates)}
        </Box>
      </Box>

      {/* Right card slot */}
      <Box
        sx={{
          display: { xs: 'contents', md: 'block' },
          gridColumn: { md: 3 },
          justifySelf: 'start',
          width: '100%',
          maxWidth: { md: 560 },
          pl: { md: 4 },
        }}
      >
        {!alignLeft && <Box sx={{ gridColumn: { xs: 2, md: 'auto' }, gridRow: 1 }}>{card}</Box>}
      </Box>

      {/* Horizontal connector tick — spine → card.
          Desktop: spine sits at container centre (50%), the spine column is
          80px wide so the card edge is 40px from centre.
          Mobile: spine is 36px from the left edge; the card column starts at
          72px + 12px gap → 48px connector. */}
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          height: 2,
          bgcolor: 'primary.main',
          opacity: 0.55,
          borderRadius: 1,
          // xs: spine→card is always left→right. md: origin sits at the spine
          // end so the tick "grows" outward toward the card on both sides.
          transform: `scaleX(${tickScale})`,
          ...(alignLeft
            ? {
                // left card: tick occupies [50%-40px, 50%], grows leftward
                left: { xs: 36, md: 'calc(50% - 40px)' },
                width: { xs: 48, md: 40 },
                transformOrigin: { xs: 'left center', md: 'right center' },
              }
            : {
                // right card: tick occupies [50%, 50%+40px], grows rightward
                left: { xs: 36, md: '50%' },
                width: { xs: 48, md: 40 },
                transformOrigin: 'left center',
              }),
          pointerEvents: 'none',
        }}
      />
    </Box>
  );
};

/**
 * Full experience section — heading + years stat + central spine +
 * alternating rows. Scroll position drives a single `progress` value that
 * scrubs the spine growth, every tick and each row's reveal, so the
 * animation plays forward scrolling down and reverses scrolling back up.
 */
const Experience: FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const ticking = useRef(false);

  useEffect(() => {
    const compute = () => {
      ticking.current = false;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the section top hits the viewport bottom, 1 when its bottom
      // reaches ~20% from the top — gives the spine room to fully draw.
      const p = clamp01((vh - rect.top) / (vh * 0.75 + rect.height * 0.35));
      setProgress(p);
    };

    const onScroll = () => {
      if (!ticking.current) {
        ticking.current = true;
        window.requestAnimationFrame(compute);
      }
    };

    compute();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <Box
      component="section"
      id="experience"
      ref={sectionRef}
      sx={{ py: { xs: 8, md: 12 }, borderTop: '1px solid', borderColor: 'divider' }}
    >
      <Container maxWidth="lg">
        <SectionHeading
          label="experience"
          title="Where I've worked"
          subtitle="A decade across banking, fintech and web — from retail banking operations to Spring Boot payment systems."
        />

        {/* Headline stats — total years + role count */}
        <Reveal>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={{ xs: 2, sm: 6 }}
            sx={{ mb: { xs: 4, md: 6 }, alignItems: { sm: 'baseline' } }}
          >
            <Box>
              <Typography
                sx={{
                  fontSize: { xs: '3rem', md: '3.75rem' },
                  fontWeight: 800,
                  lineHeight: 1,
                  color: 'primary.main',
                  fontFamily: '"Roboto Mono", monospace',
                }}
              >
                {TOTAL_YEARS}
              </Typography>
              <Typography variant="overline" color="text.secondary">
                years of experience
              </Typography>
            </Box>
            <Box>
              <Typography
                sx={{
                  fontSize: { xs: '3rem', md: '3.75rem' },
                  fontWeight: 800,
                  lineHeight: 1,
                  color: 'text.primary',
                  fontFamily: '"Roboto Mono", monospace',
                }}
              >
                {ROW_COUNT}
              </Typography>
              <Typography variant="overline" color="text.secondary">
                roles across {ROW_COUNT} companies
              </Typography>
            </Box>
          </Stack>
        </Reveal>

        {/* Timeline body — position:relative hosts the growing spine */}
        <Box sx={{ position: 'relative' }}>
          {/* Central spine — grows downward with scroll progress
              (scaleY 0→1, transform-origin top). Reverses on scroll-up. */}
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: { xs: 36, md: '50%' },
              width: 2,
              ml: { xs: -1, md: '-1px' },
              bgcolor: 'primary.main',
              opacity: 0.4,
              borderRadius: 1,
              transform: `scaleY(${progress})`,
              transformOrigin: 'top center',
              pointerEvents: 'none',
            }}
          />

          {/* Travelling pulse at the spine's growing tip — rides the
              scroll progress down (and back up in reverse). */}
          {progress > 0.005 && progress < 0.995 && (
            <Box
              sx={{
                position: 'absolute',
                top: `${progress * 100}%`,
                left: { xs: 36, md: '50%' },
                width: 10,
                height: 10,
                ml: -5,
                mt: '-5px',
                borderRadius: '50%',
                bgcolor: '#f0523d',
                boxShadow: '0 0 14px 4px rgba(240,82,61,0.5)',
                transform: 'translateY(-50%)',
                pointerEvents: 'none',
                zIndex: 3,
              }}
            />
          )}

          {EXPERIENCE.map((entry, i) => (
            <TimelineRow
              key={entry.org + entry.dates}
              entry={entry}
              index={i}
              alignLeft={i % 2 === 0}
              progress={progress}
            />
          ))}
        </Box>
      </Container>
    </Box>
  );
};

export default Experience;
