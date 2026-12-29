import { FC } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import PaginationBar from '@/app/components/PaginationBar';
import PostsList from '@/app/components/PostsList';
import SectionHeading from '@/app/components/SectionHeading';
import { getBlogPostsPage } from '@/lib/blog';

// Dynamic — articles are served from the Postgres blog_posts cache (kept
// fresh by the daily dev.to sync), so render per request.
export const dynamic = 'force-dynamic';

/**
 * Blog index — all cached dev.to articles, paginated 10 per page via
 * ?page=N. Data refreshes daily at 02:00 GMT (lib/blogScheduler.ts).
 */
const PostsPage: FC<{ searchParams: Promise<{ page?: string }> }> = async ({ searchParams }) => {
  const { page: raw } = await searchParams;
  const page = Math.max(1, parseInt(raw ?? '1', 10) || 1);
  const { items, totalPages } = await getBlogPostsPage(page);

  return (
    <Box sx={{ py: { xs: 6, md: 10 } }}>
      <Container maxWidth="lg">
        <SectionHeading
          label="writing"
          title="Blog"
          subtitle="Articles and tutorials I've published on dev.to — mostly Java, Spring Boot, and full-stack development."
        />
        <PostsList posts={items} />
        <PaginationBar page={page} totalPages={totalPages} basePath="/posts" />
      </Container>
    </Box>
  );
};

export default PostsPage;
