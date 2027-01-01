'use client';

import { FC, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import PaginationBar from '@/components/PaginationBar';
import PostsList from '@/components/PostsList';
import SectionHeading from '@/components/SectionHeading';
import PageBreadcrumbs from '@/components/PageBreadcrumbs';
import { get } from '@/lib/api';
import type { DevToArticle } from '@/lib/types';

/**
 * Blog index — all cached dev.to articles, paginated 10 per page via
 * ?page=N (server-side pagination through GET /api/posts?page=N).
 * Data refreshes daily at 02:00 GMT (API scheduler).
 */
const PostsPage: FC = () => {
  const [searchParams] = useSearchParams();
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10) || 1);
  const [items, setItems] = useState<DevToArticle[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    get<{ items: DevToArticle[]; totalPages: number }>(`/posts?page=${page}`)
      .then((d) => {
        if (cancelled) return;
        setItems(d.items);
        setTotalPages(d.totalPages);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page]);

  return (
    <Box sx={{ py: { xs: 4, md: 6 } }}>
      <Container maxWidth="lg">
        <PageBreadcrumbs items={[{ label: 'Blog' }]} />
        <SectionHeading
          label="writing"
          title="Blog"
          subtitle="Articles and tutorials I've published on dev.to — mostly Java, Spring Boot, and full-stack development."
        />
        {!loading && <PostsList posts={items} />}
        <PaginationBar page={page} totalPages={totalPages} basePath="/posts" />
      </Container>
    </Box>
  );
};

export default PostsPage;
