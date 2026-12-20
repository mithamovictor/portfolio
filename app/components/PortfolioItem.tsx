'use client';

import { FC, useState, useMemo, ElementType } from 'react';
import toast from 'react-hot-toast';
import Image from 'next/image';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import CloseIcon from '@mui/icons-material/Close';
import DownloadIcon from '@mui/icons-material/Download';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import CodeIcon from '@mui/icons-material/Code';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

// Tech icons for the stack chips in the project dialog
import { FaJava, FaReact, FaNodeJs, FaPhp, FaLaravel, FaWordpress, FaJs, FaHtml5, FaCss3Alt } from 'react-icons/fa';
import {
  SiSpringboot,
  SiPostgresql,
  SiMysql,
  SiSocketdotio,
  SiJquery,
  SiJavascript,
  SiNextdotjs,
  SiTypescript,
  SiDocker,
  SiKubernetes,
  SiMongodb,
  SiRedis,
} from 'react-icons/si';
import { MdCode, MdVideoLibrary } from 'react-icons/md';
import { IconType } from 'react-icons';
import { useCart } from '@/lib/cart';

// Maps stack keywords (lowercased) to icon components for the tech row
const techIconMap: Record<string, IconType | ElementType<{ size?: number | string }>> = {
  java: FaJava,
  'spring boot': SiSpringboot,
  react: FaReact,
  'next.js': SiNextdotjs,
  nextjs: SiNextdotjs,
  typescript: SiTypescript,
  postgresql: SiPostgresql,
  mongodb: SiMongodb,
  mysql: SiMysql,
  redis: SiRedis,
  docker: SiDocker,
  kubernetes: SiKubernetes,
  'node.js': FaNodeJs,
  'socket.io': SiSocketdotio,
  php: FaPhp,
  laravel: FaLaravel,
  javascript: FaJs,
  vanilla: SiJavascript,
  'html/css': FaHtml5,
  css: FaCss3Alt,
  css3: FaCss3Alt,
  html5: FaHtml5,
  wordpress: FaWordpress,
  'video editing': MdVideoLibrary,
  jquery: SiJquery,
};

const getTechIcon = (tech: string) => {
  const normalized = tech.toLowerCase().trim();
  for (const [key, icon] of Object.entries(techIconMap)) {
    if (normalized.includes(key)) return icon;
  }
  return MdCode;
};

interface PortfolioItemProps {
  _id?: { toString(): string };
  title: string;
  year: string;
  image: string;
  problem: string;
  solution: string;
  stack: string;
  outcome: string;
  link: string;
  downloadable?: boolean;
  price?: number;
  /** Alternating list layout — image on the right instead of left. */
  flip?: boolean;
}

/**
 * Single project list row — screenshot on one side, details on the
 * other (alternating via `flip`, image-left for the first item).
 * Clicking the row opens a detail Dialog with problem / solution /
 * outcome and the full tech stack. Projects flagged `downloadable`
 * get cart/checkout actions inline.
 */
const PortfolioItem: FC<PortfolioItemProps> = ({
  _id,
  title,
  year,
  image,
  problem,
  solution,
  stack,
  outcome,
  link,
  downloadable,
  price,
  flip,
}) => {
  const [open, setOpen] = useState(false);
  const cart = useCart();
  const projectId = _id?.toString() ?? '';
  const inCart = projectId ? cart.has(projectId) : false;
  const isPaid = !!(price && price > 0);
  const hasLink = !!link && link !== '#';

  // Parse the comma-separated stack string into icon + label pairs once
  const stackIcons = useMemo(
    () =>
      stack
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((name) => ({ name, Icon: getTechIcon(name) as ElementType<{ size?: number | string }> })),
    [stack],
  );

  return (
    <>
      {/* List row — image + summary. Click anywhere opens the detail dialog. */}
      <Box
        component="article"
        onClick={() => setOpen(true)}
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: flip ? 'row-reverse' : 'row' },
          gap: { xs: 2, sm: 4 },
          cursor: 'pointer',
          '&:hover .project-image': { transform: 'scale(1.05)' },
        }}
      >
        {/* Screenshot */}
        <Box
          sx={{
            position: 'relative',
            width: { xs: '100%', sm: 380 },
            flexShrink: 0,
            aspectRatio: '16/10',
            borderRadius: 3,
            overflow: 'hidden',
            bgcolor: 'grey.200',
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Image
            src={image || '/images/logo/vic_logo_4.png'}
            alt={title}
            fill
            loading="lazy"
            className="project-image"
            style={{ objectFit: 'cover', transition: 'transform 0.5s ease' }}
          />
          {/* Downloadable badge — always visible so visitors spot paid code */}
          {downloadable && (
            <Chip
              icon={<CodeIcon sx={{ fontSize: 16 }} />}
              label={isPaid ? `Code · $${price}` : 'Free Code'}
              size="small"
              sx={{
                position: 'absolute',
                top: 12,
                right: 12,
                bgcolor: 'rgba(255,255,255,0.95)',
                color: '#0e0e0e',
                fontWeight: 600,
              }}
            />
          )}
        </Box>

        {/* Details column — right-aligned when the image sits on the right */}
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            textAlign: { xs: 'left', sm: flip ? 'right' : 'left' },
          }}
        >
          <Typography
            variant="overline"
            color="primary.main"
            sx={{ fontFamily: '"Roboto Mono", monospace', letterSpacing: 1 }}
          >
            {year}
          </Typography>
          <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: '-0.5px', color: 'text.primary' }}>
            {title}
          </Typography>

          {/* Tech stack icons with tooltips */}
          {stackIcons.length > 0 && (
            <Stack
              direction="row"
              spacing={1}
              sx={{
                my: 1.5,
                flexWrap: 'wrap',
                justifyContent: { xs: 'flex-start', sm: flip ? 'flex-end' : 'flex-start' },
              }}
            >
              {stackIcons.map(({ name, Icon }, i) => (
                <Tooltip key={i} title={name} arrow>
                  <Box component="span" sx={{ color: 'primary.main', display: 'inline-flex' }}>
                    <Icon size={20} />
                  </Box>
                </Tooltip>
              ))}
            </Stack>
          )}

          {(problem || solution) && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                lineHeight: 1.7,
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {problem || solution}
            </Typography>
          )}

          {/* Actions — stopPropagation so they don't trigger the row's dialog */}
          <Stack
            direction="row"
            spacing={1.5}
            sx={{
              mt: 'auto',
              pt: 2.5,
              flexWrap: 'wrap',
              justifyContent: { xs: 'flex-start', sm: flip ? 'flex-end' : 'flex-start' },
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <Button
              variant="text"
              size="small"
              endIcon={<ArrowForwardIcon />}
              onClick={() => setOpen(true)}
              sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}
            >
              Details
            </Button>
            {hasLink && (
              <Button
                variant="contained"
                size="small"
                component="a"
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                endIcon={<OpenInNewIcon />}
              >
                Launch Project
              </Button>
            )}
            {downloadable && isPaid && projectId && (
              <Button
                variant="outlined"
                size="small"
                onClick={() => {
                  cart.add({ id: projectId, title, price: price ?? 0, year });
                  toast.success(`"${title}" added to cart — checkout from the cart button.`);
                }}
                startIcon={inCart ? <DownloadIcon /> : <AddShoppingCartIcon />}
                sx={{
                  borderColor: 'grey.300',
                  color: 'text.primary',
                  '&:hover': { borderColor: 'primary.main', color: 'primary.main' },
                }}
              >
                {inCart ? 'In cart — view cart' : `Buy code · $${price}`}
              </Button>
            )}
            {downloadable && !isPaid && projectId && (
              <Button
                variant="outlined"
                size="small"
                component="a"
                href={`/api/download/free/${projectId}`}
                startIcon={<DownloadIcon />}
                sx={{
                  borderColor: 'grey.300',
                  color: 'text.primary',
                  '&:hover': { borderColor: 'primary.main', color: 'primary.main' },
                }}
              >
                Download free code
              </Button>
            )}
          </Stack>
        </Box>
      </Box>

      {/* Detail dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
        <IconButton
          onClick={() => setOpen(false)}
          aria-label="close"
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            zIndex: 1,
            color: 'text.secondary',
            bgcolor: 'rgba(0,0,0,0.06)',
          }}
        >
          <CloseIcon />
        </IconButton>
        <DialogContent sx={{ p: 0 }}>
          <Grid container>
            {/* Left: project image */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Box
                sx={{
                  display: 'flex',
                  height: { xs: 220, md: '100%' },
                  minHeight: { md: 380 },
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: 'background.default',
                  p: 3,
                }}
              >
                <Box sx={{ position: 'relative', width: '100%', height: { xs: 180, md: 280 } }}>
                  <Image
                    src={image || '/images/logo/vic_logo_4.png'}
                    alt={title}
                    fill
                    style={{ objectFit: 'contain' }}
                  />
                </Box>
              </Box>
            </Grid>

            {/* Right: details */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Box sx={{ p: { xs: 3, md: 4 }, height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ flexGrow: 1 }}>
                  <Typography
                    variant="h5"
                    sx={{ fontWeight: 800, letterSpacing: '-0.5px', mb: 1, color: 'primary.main' }}
                  >
                    {title}
                  </Typography>
                  <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 3 }}>
                    <Typography variant="overline" color="text.secondary">
                      {year}
                    </Typography>
                    <Box sx={{ width: 1, height: 18, borderLeft: '1px solid', borderLeftColor: 'divider' }} />
                    {/* Tech stack icons with tooltips */}
                    <Stack direction="row" spacing={1}>
                      {stackIcons.map(({ name, Icon }, i) => (
                        <Tooltip key={i} title={name} arrow>
                          <Box component="span" sx={{ color: 'primary.main', display: 'inline-flex' }}>
                            <Icon size={18} />
                          </Box>
                        </Tooltip>
                      ))}
                    </Stack>
                  </Stack>

                  {/* Problem / solution / outcome sections */}
                  <Stack spacing={2.5}>
                    {[
                      { label: 'The Problem', text: problem },
                      { label: 'The Solution', text: solution },
                      { label: 'Key Outcome', text: outcome },
                    ]
                      .filter((s) => s.text)
                      .map((s) => (
                        <Box key={s.label}>
                          <Typography variant="overline" color="primary.main" sx={{ display: 'block', mb: 0.5 }}>
                            {s.label}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65 }}>
                            {s.text}
                          </Typography>
                        </Box>
                      ))}
                  </Stack>
                </Box>

                {/* Actions: live project link + code download */}
                <Stack direction="row" spacing={1.5} sx={{ mt: 4 }}>
                  {hasLink && (
                    <Button
                      variant="contained"
                      component="a"
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      endIcon={<OpenInNewIcon />}
                      fullWidth
                    >
                      Launch Project
                    </Button>
                  )}
                  {downloadable && isPaid && projectId && (
                    <Button
                      variant="outlined"
                      onClick={() => {
                        cart.add({ id: projectId, title, price: price ?? 0, year });
                        toast.success(`"${title}" added to cart — checkout from the cart button.`);
                      }}
                      startIcon={inCart ? <DownloadIcon /> : <AddShoppingCartIcon />}
                      fullWidth
                      sx={{
                        borderColor: 'grey.300',
                        color: 'text.primary',
                        '&:hover': { borderColor: 'primary.main', color: 'primary.main' },
                      }}
                    >
                      {inCart ? 'In cart — view cart' : `Buy code · $${price}`}
                    </Button>
                  )}
                  {downloadable && !isPaid && projectId && (
                    <Button
                      variant="outlined"
                      component="a"
                      href={`/api/download/free/${projectId}`}
                      startIcon={<DownloadIcon />}
                      fullWidth
                      sx={{
                        borderColor: 'grey.300',
                        color: 'text.primary',
                        '&:hover': { borderColor: 'primary.main', color: 'primary.main' },
                      }}
                    >
                      Download free code
                    </Button>
                  )}
                </Stack>
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PortfolioItem;
