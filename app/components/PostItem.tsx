import { FC } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Image from 'next/image';
import { DevToArticle } from '@/lib/devto';

/**
 * Blog post list row — horizontal layout with the cover image on the left
 * and text content on the right (stacks vertically on small screens).
 * Clicking opens the article on dev.to (canonical source) in a new tab.
 */
const PostItem: FC<{ post: DevToArticle }> = ({ post }) => {
  const date = post.published_at
    ? new Date(post.published_at).toLocaleDateString('en-KE', { year: 'numeric', month: 'short', day: 'numeric' })
    : '';
  const image = post.cover_image || post.social_image;

  return (
    <Box
      component="article"
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        gap: { xs: 2, sm: 3 },
      }}
    >
      {/* Cover image — fixed width on desktop, full-width on mobile */}
      <Box
        sx={{
          position: 'relative',
          width: { xs: '100%', sm: 220 },
          height: { xs: 180, sm: 150 },
          flexShrink: 0,
          borderRadius: 2,
          overflow: 'hidden',
          bgcolor: 'action.hover',
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        {image ? (
          // unoptimized: dev.to images are already CDN-resized, and the
          // Next image optimizer rejects these remote URLs.
          <Image
            src={image}
            alt={post.title}
            fill
            sizes="220px"
            loading="lazy"
            unoptimized
            style={{ objectFit: 'cover' }}
          />
        ) : (
          <Box sx={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Typography variant="body2" color="text.disabled">
              No image
            </Typography>
          </Box>
        )}
      </Box>

      {/* Text content */}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        {/* Tag chips */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 1.5 }}>
          {post.tag_list?.slice(0, 3).map((tag) => (
            <Chip key={tag} label={`#${tag}`} size="small" variant="outlined" sx={{ fontSize: '0.75rem' }} />
          ))}
        </Box>

        <Typography variant="h6" sx={{ fontWeight: 700, mb: 1, lineHeight: 1.35 }}>
          <Link href={post.url} target="_blank" rel="noopener noreferrer" underline="hover" color="text.primary">
            {post.title}
          </Link>
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            lineHeight: 1.7,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            mb: 1.5,
          }}
        >
          {post.description}
        </Typography>

        {/* Footer: date + read time + reactions */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="caption" color="text.secondary">
            {date} · {post.reading_time_minutes} min read
          </Typography>
          <Link
            href={post.url}
            target="_blank"
            rel="noopener noreferrer"
            color="primary.main"
            underline="hover"
            sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontWeight: 600, fontSize: '0.85rem' }}
          >
            Read <ArrowForwardIcon sx={{ fontSize: 14 }} />
          </Link>
        </Box>
      </Box>
    </Box>
  );
};

export default PostItem;
