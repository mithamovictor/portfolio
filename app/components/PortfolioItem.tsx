'use client';

import { FC, useState, useMemo, ElementType } from 'react';
import toast from 'react-hot-toast';
import Image from 'next/image';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import CloseIcon from '@mui/icons-material/Close';
import DownloadIcon from '@mui/icons-material/Download';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import CodeIcon from '@mui/icons-material/Code';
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
}

/**
 * Single project card. Clicking opens a detail Dialog with problem /
 * solution / outcome and the tech stack. Projects flagged `downloadable`
 * get a "Get the code" button pointing at the /download page.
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
}) => {
  const [open, setOpen] = useState(false);
  const cart = useCart();
  const projectId = _id?.toString() ?? '';
  const inCart = projectId ? cart.has(projectId) : false;
  const isPaid = !!(price && price > 0);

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
      {/* Card — image with hover overlay revealing the title */}
      <Box
        onClick={() => setOpen(true)}
        sx={{
          cursor: 'pointer',
          position: 'relative',
          borderRadius: 3,
          overflow: 'hidden',
          aspectRatio: '16/10',
          bgcolor: 'grey.200',
          border: '1px solid',
          borderColor: 'divider',
          transition: 'transform 0.35s ease, box-shadow 0.35s ease',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 16px 40px rgba(14,14,14,0.12)',
            '& .overlay': { opacity: 1 },
            '& .project-image': { transform: 'scale(1.06)' },
          },
        }}
      >
        <Image
          src={image || '/images/logo/vic_logo_4.png'}
          alt={title}
          fill
          className="project-image"
          style={{ objectFit: 'cover', transition: 'transform 0.5s ease' }}
        />
        {/* Hover overlay */}
        <Box
          className="overlay"
          sx={{
            position: 'absolute',
            inset: 0,
            bgcolor: 'rgba(14,14,14,0.82)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            p: 3,
            opacity: 0,
            transition: 'opacity 0.3s ease',
            textAlign: 'center',
          }}
        >
          <Typography variant="h6" sx={{ color: '#fff', fontWeight: 700, mb: 0.5 }}>
            {title}
          </Typography>
          <Typography variant="body2" sx={{ color: '#f0523d', fontWeight: 600, mb: 2 }}>
            {year}
          </Typography>
          <Button variant="contained" size="small" sx={{ borderRadius: 50, textTransform: 'none', px: 3 }}>
            View Details
          </Button>
        </Box>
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
                  {link && link !== '#' && (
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
