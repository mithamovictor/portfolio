import cron from 'node-cron';
import { syncBlogPosts } from '@/lib/blog';
import connectDB from '@/lib/db';
import { BlogPost, seedIfEmpty } from '@/lib/models';

/**
 * Daily blog sync scheduler — runs inside the Next.js server process via
 * the instrumentation register() hook (instrumentation.ts).
 *
 * Schedule: 02:00 GMT (= 02:00 UTC) every day. node-cron evaluates the
 * cron expression in the given IANA timezone; 'UTC' is GMT.
 * Each run wipes the `blogposts` collection and reinserts fresh articles
 * fetched from the dev.to API.
 */

const BLOG_SYNC_SCHEDULE = '0 2 * * *'; // 02:00 daily
const BLOG_SYNC_TIMEZONE = 'UTC'; // GMT

let started = false;

export function initBlogSyncScheduler() {
  if (started) return;
  started = true;

  cron.schedule(
    BLOG_SYNC_SCHEDULE,
    async () => {
      try {
        const n = await syncBlogPosts();
        console.log(`[blog-sync] ${new Date().toISOString()} — synced ${n} posts`);
      } catch (e) {
        console.error('[blog-sync] sync failed:', e);
      }
    },
    { timezone: BLOG_SYNC_TIMEZONE },
  );
  console.log(`[blog-sync] scheduled '${BLOG_SYNC_SCHEDULE}' @ ${BLOG_SYNC_TIMEZONE}`);

  // Populate the cache on boot if empty, so a fresh deploy doesn't show
  // "No posts" until the first scheduled run.
  void (async () => {
    try {
      await connectDB();
      await seedIfEmpty();
      if ((await BlogPost.countDocuments()) === 0) {
        const n = await syncBlogPosts();
        console.log(`[blog-sync] initial sync stored ${n} posts`);
      }
    } catch (e) {
      console.error('[blog-sync] initial sync failed:', e);
    }
  })();
}
