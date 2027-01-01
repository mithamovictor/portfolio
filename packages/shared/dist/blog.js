'use strict';
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.syncBlogPosts = syncBlogPosts;
exports.getBlogPosts = getBlogPosts;
exports.getBlogPostsPage = getBlogPostsPage;
const db_1 = __importDefault(require('./db'));
const models_1 = require('./models');
const devto_1 = require('./devto');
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
async function syncBlogPosts() {
  const articles = await (0, devto_1.fetchDevToArticles)();
  // Bail before wiping if dev.to is unreachable/returns nothing — keeps the
  // last good cache instead of emptying the blog.
  if (articles.length === 0) return 0;
  const dataSource = await (0, db_1.default)();
  const blogRepo = dataSource.getRepository(models_1.BlogPost);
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
  const dataSource = await (0, db_1.default)();
  const count = await dataSource.getRepository(models_1.BlogPost).count();
  if (count === 0) {
    try {
      await syncBlogPosts();
    } catch (e) {
      console.error('Initial blog sync failed:', e);
    }
  }
}
/** Fetch cached articles, newest first. `limit`/`skip` for pagination. */
async function getBlogPosts(opts = {}) {
  try {
    const dataSource = await (0, db_1.default)();
    await ensureBlogPostsPopulated();
    const posts = await dataSource.getRepository(models_1.BlogPost).find({
      order: { publishedAt: 'DESC' },
      skip: opts.skip,
      take: opts.limit,
    });
    return posts.map((post) => post.article);
  } catch (e) {
    console.error('getBlogPosts failed:', e);
    return [];
  }
}
/** Paginated page of cached articles for /posts. */
async function getBlogPostsPage(page = 1) {
  try {
    const dataSource = await (0, db_1.default)();
    await ensureBlogPostsPopulated();
    const blogRepo = dataSource.getRepository(models_1.BlogPost);
    const total = await blogRepo.count();
    const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const posts = await blogRepo.find({
      order: { publishedAt: 'DESC' },
      skip: (safePage - 1) * PER_PAGE,
      take: PER_PAGE,
    });
    return { items: posts.map((post) => post.article), total, totalPages };
  } catch (e) {
    console.error('getBlogPostsPage failed:', e);
    return { items: [], total: 0, totalPages: 1 };
  }
}
