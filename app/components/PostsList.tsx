import { FC } from 'react';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import PostItem from '@/app/components/PostItem';
import { fetchDevToArticles } from '@/lib/devto';

/**
 * Blog list — server component that pulls published articles from the
 * dev.to API (cached for 5 minutes via fetch revalidate).
 * `limit` controls how many posts to show (homepage vs full page).
 */
const PostsList: FC<{ limit?: number }> = async ({ limit }) => {
  const posts = await fetchDevToArticles(limit);

  if (posts.length === 0) {
    return (
      <Typography sx={{ textAlign: 'center', py: 4 }} color="text.secondary">
        No posts available at the moment — check back soon.
      </Typography>
    );
  }

  return (
    <Grid container spacing={3}>
      {posts.map((post) => (
        <Grid key={post.id} size={{ xs: 12, md: 6, lg: 4 }}>
          <PostItem post={post} />
        </Grid>
      ))}
    </Grid>
  );
};

export default PostsList;
