'use client';

import { FC } from 'react';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import PostItem from '@/components/PostItem';
import Reveal from '@/components/Reveal';
import type { DevToArticle } from '@/lib/types';

/**
 * Blog list — renders articles fetched from GET /api/posts (the Postgres
 * blog_posts cache synced from dev.to daily). Pages pass a pre-fetched
 * page of posts; the homepage passes limit=4.
 * Layout: vertical list of image-left/text-right rows.
 */
const PostsList: FC<{ posts: DevToArticle[] }> = ({ posts }) => {
  if (posts.length === 0) {
    return (
      <Typography sx={{ textAlign: 'center', py: 4 }} color="text.secondary">
        No posts available at the moment — check back soon.
      </Typography>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
      {posts.map((post, i) => (
        <Reveal key={post.id} delay={Math.min(i, 8) * 80} animation="fadeIn">
          {i > 0 && <Divider sx={{ my: 1 }} />}
          <Box sx={{ py: { xs: 2.5, sm: 4 } }}>
            <PostItem post={post} />
          </Box>
        </Reveal>
      ))}
    </Box>
  );
};

export default PostsList;
