import { FC } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { DevToArticle } from '@/lib/devto';

/**
 * Blog post card — data comes from the dev.to API. Clicking opens the
 * article on dev.to (canonical source) in a new tab.
 */
const PostItem: FC<{ post: DevToArticle }> = ({ post }) => {
  const date = post.published_at
    ? new Date(post.published_at).toLocaleDateString('en-KE', { year: 'numeric', month: 'short', day: 'numeric' })
    : '';

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ p: 3, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
        {/* Tag chips */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 2 }}>
          {post.tag_list?.slice(0, 3).map((tag) => (
            <Chip key={tag} label={`#${tag}`} size="small" variant="outlined" sx={{ fontSize: '0.75rem' }} />
          ))}
        </Box>

        <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5, lineHeight: 1.35 }}>
          <Link href={post.url} target="_blank" rel="noopener noreferrer" underline="hover" color="text.primary">
            {post.title}
          </Link>
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7, flexGrow: 1, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {post.description}
        </Typography>

        {/* Footer: date + read time + reactions */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 2.5, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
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
      </CardContent>
    </Card>
  );
};

export default PostItem;
