'use strict';
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.initBlogSyncScheduler = initBlogSyncScheduler;
const node_cron_1 = __importDefault(require('node-cron'));
const blog_1 = require('./blog');
const db_1 = __importDefault(require('./db'));
const models_1 = require('./models');
/**
 * Daily blog sync scheduler — runs inside the Next.js server process via
 * the instrumentation register() hook (instrumentation.ts).
 *
 * Schedule: 02:00 GMT (= 02:00 UTC) every day. node-cron evaluates the
 * cron expression in the given IANA timezone; 'UTC' is GMT.
 * Each run wipes the `blog_posts` table and reinserts fresh articles
 * fetched from the dev.to API.
 */
const BLOG_SYNC_SCHEDULE = '0 2 * * *'; // 02:00 daily
const BLOG_SYNC_TIMEZONE = 'UTC'; // GMT
let started = false;
function initBlogSyncScheduler() {
  if (started) return;
  started = true;
  node_cron_1.default.schedule(
    BLOG_SYNC_SCHEDULE,
    async () => {
      try {
        const n = await (0, blog_1.syncBlogPosts)();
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
      const dataSource = await (0, db_1.default)();
      if ((await dataSource.getRepository(models_1.BlogPost).count()) === 0) {
        const n = await (0, blog_1.syncBlogPosts)();
        console.log(`[blog-sync] initial sync stored ${n} posts`);
      }
    } catch (e) {
      console.error('[blog-sync] initial sync failed:', e);
    }
  })();
}
