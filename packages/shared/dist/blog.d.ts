import { DevToArticle } from './devto';
/**
 * Wipe the blog_posts table and repopulate it from dev.to.
 * Returns the number of articles stored. If dev.to is unreachable or
 * returns nothing the existing cache is left untouched (returns 0).
 */
export declare function syncBlogPosts(): Promise<number>;
/** Fetch cached articles, newest first. `limit`/`skip` for pagination. */
export declare function getBlogPosts(opts?: { limit?: number; skip?: number }): Promise<DevToArticle[]>;
/** Paginated page of cached articles for /posts. */
export declare function getBlogPostsPage(page?: number): Promise<{
  items: DevToArticle[];
  total: number;
  totalPages: number;
}>;
