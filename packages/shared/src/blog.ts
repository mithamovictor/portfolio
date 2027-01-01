import connectDB from './db';
import { BlogPost } from './models';
import { DevToArticle, fetchDevToArticles } from './devto';

/**
 * Blog cache layer — reads articles from the `blog_posts` Postgres table
 * instead of hitting the dev.to API on every page view. The table is
 * refreshed daily at 02:00 GMT by the scheduler (lib/blogScheduler.ts) and
 * lazily on first read if it is still empty.
 */

const PER_PAGE = 10;

/**
 * Wipe the blog_posts table and repopulate it from dev.to.
 * Returns the number of articles stored. If dev.to is unreachable or
 * returns nothing the existing cache is left untouched (returns 0).
 */
export async function syncBlogPosts(): Promise<number> {
  const articles = await fetchDevToArticles();
  // Bail before wiping if dev.to is unreachable/returns nothing — keeps the
  // last good cache instead of emptying the blog.
  if (articles.length === 0) return 0;

  const dataSource = await connectDB();
  const blogRepo = dataSource.getRepository(BlogPost);
  await blogRepo.createQueryBuilder().delete().execute();

  const now = new Date();
  await blogRepo.save(
    articles.map((a) =>
      blogRepo.create({
        devToId: a.id,
        article: a,
        publishedAt: a.published_at ? new Date(a.published_at) : now,
        syncedAt: now,
      }),
    ),
  );
  return articles.length;
}

/** Populate the cache once if the table is empty (first deploy). */
async function ensureBlogPostsPopulated() {
  const dataSource = await connectDB();
  const count = await dataSource.getRepository(BlogPost).count();
  if (count === 0) {
    try {
      await syncBlogPosts();
    } catch (e) {
      console.error('Initial blog sync failed:', e);
    }
  }
}

/** Fetch articles live from dev.to; falls back to the Postgres cache. */
async function getLiveOrCached(opts: { limit?: number; skip?: number } = {}): Promise<DevToArticle[]> {
  const live = await fetchDevToArticles();
  if (live.length > 0) {
    const sorted = live.sort((a, b) => (b.published_at || '').localeCompare(a.published_at || ''));
    return sorted.slice(opts.skip ?? 0, (opts.skip ?? 0) + (opts.limit ?? sorted.length));
  }
  // dev.to unreachable — serve the last synced cache
  const dataSource = await connectDB();
  const posts = await dataSource.getRepository(BlogPost).find({
    order: { publishedAt: 'DESC' },
    skip: opts.skip,
    take: opts.limit,
  });
  return posts.map((post) => post.article as DevToArticle);
}

/** Fetch articles, newest first. `limit`/`skip` for pagination. */
export async function getBlogPosts(opts: { limit?: number; skip?: number } = {}): Promise<DevToArticle[]> {
  try {
    return await getLiveOrCached(opts);
  } catch (e) {
    console.error('getBlogPosts failed:', e);
    return [];
  }
}

/** Paginated page of articles for /posts — live dev.to first, cache fallback. */
export async function getBlogPostsPage(
  page = 1,
): Promise<{ items: DevToArticle[]; total: number; totalPages: number }> {
  try {
    const live = await fetchDevToArticles();
    if (live.length > 0) {
      const sorted = live.sort((a, b) => (b.published_at || '').localeCompare(a.published_at || ''));
      const total = sorted.length;
      const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
      const safePage = Math.min(Math.max(1, page), totalPages);
      return { items: sorted.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE), total, totalPages };
    }
    // dev.to unreachable — serve the last synced cache
    const dataSource = await connectDB();
    const blogRepo = dataSource.getRepository(BlogPost);
    const total = await blogRepo.count();
    const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const posts = await blogRepo.find({
      order: { publishedAt: 'DESC' },
      skip: (safePage - 1) * PER_PAGE,
      take: PER_PAGE,
    });
    return { items: posts.map((post) => post.article as DevToArticle), total, totalPages };
  } catch (e) {
    console.error('getBlogPostsPage failed:', e);
    return { items: [], total: 0, totalPages: 1 };
  }
}
