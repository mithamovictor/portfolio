'use client';

import { FC, useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import SectionHeading from '@/app/components/SectionHeading';
import { EXPERIENCE, IExperience } from '@/lib/experience';

/**
 * Experience timeline — inspired by tim-gesemann.dev's squiggly SVG spine,
 * rebuilt for this design system: a coral path winds down the centre while
 * role cards alternate left/right. The path "draws" itself and the cards
 * stagger-fade in when the section scrolls into view (IntersectionObserver —
 * no animation library needed).
 */

// viewBox coordinates: 5 rows × ~250px min-height → nodes at these y positions.
// The pathLength="1000" attribute normalises dash math regardless of real length.
const SPINE_PATH =
  'M40,0 C50,45 30,85 40,125 ' + // approach node 1
  'C50,165 30,255 40,375 ' + // node 1 → 2
  'C30,455 50,545 40,625 ' + // node 2 → 3
  'C50,705 30,795 40,875 ' + // node 3 → 4
  'C30,955 50,1045 40,1125 ' + // node 4 → 5
  'C50,1180 30,1215 40,1250'; // tail

/** Pull the start year out of a date range like "Aug 2022 – Present". */
const startYear = (dates: string) => dates.match(/\d{4}/)?.[0] ?? '';

interface EntryCardProps {
  entry: IExperience;
  delay: number;
  inView: boolean;
}

/** Single role card — role, org, dates, summary, highlights and tech tags. */
const EntryCard: FC<EntryCardProps> = ({ entry, delay, inView }) => (
  <Box
    sx={{
      bgcolor: '#fff',
      border: '1px solid #e7e7e7',
      borderRadius: 3,
      p: { xs: 2.5, md: 3 },
      boxShadow: '0 8px 24px rgba(14,14,14,0.05)',
      opacity: inView ? 1 : 0,
      transform: inView ? 'none' : 'translateY(24px)',
      transition: `opacity .6s ease ${delay}ms, transform .6s cubic-bezier(.2,.7,.3,1) ${delay}ms`,
    }}
  >
    <Stack spacing={1.25}>
      <Box>
        <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1.05rem', color: '#0e0e0e' }}>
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
        {entry.dates}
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
            sx={{ borderColor: '#d8d8d8', color: '#4a5464', fontSize: '0.72rem', height: 24 }}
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
  inView: boolean;
}

/**
 * One timeline row: [card | node | card]. On desktop the card sits on the
 * side given by `alignLeft`; on mobile the layout collapses to
 * [node | card] via display:contents wrappers + explicit grid placement.
 */
const TimelineRow: FC<TimelineRowProps> = ({ entry, index, alignLeft, inView }) => {
  const delay = 250 + index * 140;
  const card = <EntryCard entry={entry} delay={delay} inView={inView} />;

  return (
    <Box
      sx={{
        display: 'grid',
        // Mobile: narrow spine column + card column. Desktop: card | node | card.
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
        {alignLeft && (
          <Box sx={{ gridColumn: { xs: 2, md: 'auto' }, gridRow: 1 }}>{card}</Box>
        )}
      </Box>

      {/* Spine node — year badge that pulses when the section is in view */}
      <Box
        sx={{
          gridColumn: { xs: 1, md: 2 },
          gridRow: 1,
          justifySelf: 'center',
          position: 'relative',
          zIndex: 1,
          // Mobile fallback spine: simple vertical line behind the badges
          '&::before': {
            content: '""',
            position: 'absolute',
            left: '50%',
            top: '-8px',
            bottom: '-8px',
            width: '2px',
            transform: 'translateX(-50%)',
            bgcolor: '#e7e7e7',
            display: { xs: 'block', md: 'none' },
          },
        }}
      >
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            bgcolor: '#fff',
            border: '2px solid #f0523d',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: '"Roboto Mono", monospace',
            fontSize: '0.72rem',
            fontWeight: 700,
            color: '#0e0e0e',
            boxShadow: '0 0 0 4px #f6f6f6',
            opacity: inView ? 1 : 0,
            transform: inView ? 'scale(1)' : 'scale(0.4)',
            transition: `opacity .5s ease ${delay}ms, transform .5s cubic-bezier(.34,1.56,.64,1) ${delay}ms`,
            // "Current role" gets a soft pulsing ring
            ...(entry.current && {
              '&::after': {
                content: '""',
                position: 'absolute',
                inset: -7,
                borderRadius: '50%',
                border: '2px solid rgba(240,82,61,0.45)',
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
        {!alignLeft && (
          <Box sx={{ gridColumn: { xs: 2, md: 'auto' }, gridRow: 1 }}>{card}</Box>
        )}
      </Box>
    </Box>
  );
};

/**
 * Full experience section — heading + winding SVG spine + alternating rows.
 * Client component so it can observe scroll position for the draw/reveal FX.
 */
const Experience: FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect(); // animate once
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Box component="section" id="experience" ref={sectionRef} sx={{ py: { xs: 8, md: 12 }, borderTop: '1px solid #e7e7e7' }}>
      <Container maxWidth="lg">
        <SectionHeading
          label="experience"
          title="Where I've worked"
          subtitle="Nine years across banking, fintech and web — from retail banking operations to Spring Boot payment systems."
        />

        <Box sx={{ position: 'relative' }}>
          {/* Winding SVG spine — desktop only; mobile uses the CSS line fallback.
              pathLength=1000 lets us animate dashoffset without measuring. */}
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              // Desktop: centred on the 80px node column. Mobile: centred on the 72px column.
              left: { xs: 36 - 40, md: '50%' },
              transform: { md: 'translateX(-50%)' },
              width: 80,
              display: { xs: 'none', md: 'block' },
              pointerEvents: 'none',
            }}
          >
            <svg
              viewBox="0 0 80 1250"
              preserveAspectRatio="none"
              style={{ width: '100%', height: '100%', overflow: 'visible' }}
            >
              <path
                d={SPINE_PATH}
                fill="none"
                stroke="#f0523d"
                strokeWidth={2.5}
                strokeLinecap="round"
                pathLength={1000}
                strokeDasharray={1000}
                strokeDashoffset={inView ? 0 : 1000}
                style={{
                  transition: 'stroke-dashoffset 2.4s cubic-bezier(.4,0,.2,1) 200ms',
                  // vector-effect keeps the stroke width constant when the
                  // viewBox is stretched to the real container height
                  vectorEffect: 'non-scaling-stroke',
                }}
              />
            </svg>
          </Box>

          {EXPERIENCE.map((entry, i) => (
            <TimelineRow key={entry.org + entry.dates} entry={entry} index={i} alignLeft={i % 2 === 0} inView={inView} />
          ))}
        </Box>
      </Container>
    </Box>
  );
};

export default Experience;
