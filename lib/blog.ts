import connectDB from '@/lib/db';
import { BlogPost, seedIfEmpty } from '@/lib/models';
import { DevToArticle, fetchDevToArticles } from '@/lib/devto';

/**
 * Blog cache layer — reads articles from the `blogposts` Mongo collection
 * instead of hitting the dev.to API on every page view. The collection is
 * refreshed daily at 02:00 GMT by the scheduler (lib/blogScheduler.ts) and
 * lazily on first read if it is still empty.
 */

const PER_PAGE = 10;

/**
 * Wipe the blogposts collection and repopulate it from dev.to.
 * Returns the number of articles stored. If dev.to is unreachable or
 * returns nothing the existing cache is left untouched (returns 0).
 */
export async function syncBlogPosts(): Promise<number> {
  const articles = await fetchDevToArticles();
  // Bail before wiping if dev.to is unreachable/returns nothing — keeps the
  // last good cache instead of emptying the blog.
  if (articles.length === 0) return 0;

  await connectDB();
  await seedIfEmpty();
  await BlogPost.deleteMany({});

  const now = new Date();
  await BlogPost.insertMany(
    articles.map((a) => ({
      devToId: a.id,
      article: a,
      publishedAt: a.published_at ? new Date(a.published_at) : now,
      syncedAt: now,
    })),
  );
  return articles.length;
}

/** Populate the cache once if the collection is empty (first deploy). */
async function ensureBlogPostsPopulated() {
  const count = await BlogPost.countDocuments();
  if (count === 0) {
    try {
      await syncBlogPosts();
    } catch (e) {
      console.error('Initial blog sync failed:', e);
    }
  }
}

/** Fetch cached articles, newest first. `limit`/`skip` for pagination. */
export async function getBlogPosts(opts: { limit?: number; skip?: number } = {}): Promise<DevToArticle[]> {
  try {
    await connectDB();
    await seedIfEmpty();
    await ensureBlogPostsPopulated();

    let q = BlogPost.find({}).sort({ publishedAt: -1 }).lean();
    if (opts.skip) q = q.skip(opts.skip);
    if (opts.limit) q = q.limit(opts.limit);
    const docs = await q.exec();
    return docs.map((d) => d.article as DevToArticle);
  } catch (e) {
    console.error('getBlogPosts failed:', e);
    return [];
  }
}

/** Paginated page of cached articles for /posts. */
export async function getBlogPostsPage(
  page = 1,
): Promise<{ items: DevToArticle[]; total: number; totalPages: number }> {
  try {
    await connectDB();
    await seedIfEmpty();
    await ensureBlogPostsPopulated();

    const total = await BlogPost.countDocuments();
    const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const docs = await BlogPost.find({})
      .sort({ publishedAt: -1 })
      .skip((safePage - 1) * PER_PAGE)
      .limit(PER_PAGE)
      .lean()
      .exec();
    return { items: docs.map((d) => d.article as DevToArticle), total, totalPages };
  } catch (e) {
    console.error('getBlogPostsPage failed:', e);
    return { items: [], total: 0, totalPages: 1 };
  }
}
