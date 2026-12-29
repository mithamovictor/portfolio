import { FC } from 'react';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import PostItem from '@/app/components/PostItem';
import Reveal from '@/app/components/Reveal';
import { getBlogPosts } from '@/lib/blog';
import { DevToArticle } from '@/lib/devto';

/**
 * Blog list — renders articles from the Postgres `blog_posts` cache
 * (synced from dev.to daily at 02:00 GMT). Pass `posts` to render a
 * pre-fetched page (used by /posts pagination); otherwise `limit`/`skip`
 * are applied against the cache (homepage passes limit=4).
 * Layout: vertical list of image-left/text-right rows.
 */
const PostsList: FC<{ limit?: number; skip?: number; posts?: DevToArticle[] }> = async ({ limit, skip, posts }) => {
  const items = posts ?? (await getBlogPosts({ limit, skip }));

  if (items.length === 0) {
    return (
      <Typography sx={{ textAlign: 'center', py: 4 }} color="text.secondary">
        No posts available at the moment — check back soon.
      </Typography>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
      {items.map((post, i) => (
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
