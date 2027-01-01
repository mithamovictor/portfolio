'use client';

import { FC, useEffect, useMemo, useState } from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { get } from '@/lib/api';
import { renderMarkdown } from '@/lib/markdown';
import type { DevToArticle } from '@/lib/types';

/**
 * Full blog post — renders the dev.to article body (markdown → sanitized
 * HTML) on-site, with a "View on dev.to" link below.
 */
const PostDetailPage: FC = () => {
  const { id } = useParams<{ id: string }>();
  const [post, setPost] = useState<DevToArticle | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    get<{ posts: DevToArticle[] }>('/posts?limit=30')
      .then((d) => {
        if (cancelled) return;
        const found = d.posts.find((p) => String(p.id) === String(id));
        if (found) setPost(found);
        else setNotFound(true);
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const html = useMemo(() => (post ? renderMarkdown(post.body_markdown || '') : ''), [post]);

  if (loading) return null;

  if (notFound || !post) {
    return (
      <Box sx={{ py: { xs: 8, md: 14 }, textAlign: 'center' }}>
        <Container maxWidth="sm">
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
            Post not found
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            This article doesn&apos;t exist or may have been removed.
          </Typography>
          <Button component={RouterLink} to="/posts" variant="contained" startIcon={<ArrowBackIcon />}>
            Back to blog
          </Button>
        </Container>
      </Box>
    );
  }

  const date = post.published_at
    ? new Date(post.published_at).toLocaleDateString('en-KE', { year: 'numeric', month: 'long', day: 'numeric' })
    : '';
  const image = post.cover_image || post.social_image;

  return (
    <Box sx={{ py: { xs: 4, md: 8 } }}>
      <Container maxWidth="md">
        <Button component={RouterLink} to="/posts" size="small" startIcon={<ArrowBackIcon />} sx={{ mb: 3 }}>
          All posts
        </Button>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 2 }}>
          {post.tag_list?.map((tag) => (
            <Chip key={tag} label={`#${tag}`} size="small" variant="outlined" />
          ))}
        </Box>

        <Typography variant="h3" sx={{ fontWeight: 800, letterSpacing: '-1px', mb: 1.5, lineHeight: 1.2 }}>
          {post.title}
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
          {date} · {post.reading_time_minutes} min read · published on dev.to
        </Typography>

        {image && (
          <Box
            sx={{
              width: '100%',
              aspectRatio: '16/9',
              borderRadius: 2,
              overflow: 'hidden',
              mb: 4,
              bgcolor: 'action.hover',
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <img src={image} alt={post.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </Box>
        )}

        {/* Full article body — markdown rendered to sanitized HTML */}
        <Box
          className="post-body"
          sx={{
            '& h1, & h2, & h3, & h4': { fontWeight: 700, mt: 3, mb: 1.5, color: 'text.primary' },
            '& p': { lineHeight: 1.8, mb: 1.5, color: 'text.primary' },
            '& a': { color: 'primary.main' },
            '& pre': {
              bgcolor: 'background.default',
              p: 2,
              borderRadius: 1,
              overflowX: 'auto',
              border: '1px solid',
              borderColor: 'divider',
            },
            '& code': { fontFamily: '"Roboto Mono", monospace', fontSize: '0.9em' },
            '& blockquote': {
              borderLeft: '3px solid',
              borderColor: 'primary.main',
              pl: 2,
              color: 'text.secondary',
              my: 2,
            },
            '& img': { maxWidth: '100%', borderRadius: 1 },
            '& ul, & ol': { pl: 3, mb: 1.5 },
            '& li': { lineHeight: 1.8, mb: 0.5 },
          }}
          dangerouslySetInnerHTML={{ __html: html }}
        />

        <Box sx={{ mt: 5, pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
          <Button
            variant="outlined"
            component="a"
            href={post.url}
            target="_blank"
            rel="noopener noreferrer"
            endIcon={<OpenInNewIcon />}
          >
            View on dev.to
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default PostDetailPage;
