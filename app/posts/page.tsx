import { FC } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import PostsList from '@/app/components/PostsList';
import SectionHeading from '@/app/components/SectionHeading';

/**
 * Blog index — all published articles from dev.to.
 */
const PostsPage: FC = () => (
  <Box sx={{ py: { xs: 6, md: 10 } }}>
    <Container maxWidth="lg">
      <SectionHeading
        label="writing"
        title="Blog"
        subtitle="Articles and tutorials I've published on dev.to — mostly Java, Spring Boot, and full-stack development."
      />
      {/* No limit → all published posts */}
      <PostsList />
    </Container>
  </Box>
);

export default PostsPage;
