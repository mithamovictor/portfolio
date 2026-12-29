/**
 * Next.js instrumentation hook — runs once when the server starts.
 * Starts the daily dev.to → MongoDB blog sync scheduler (02:00 GMT).
 * Only runs in the Node.js runtime (not edge).
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { initBlogSyncScheduler } = await import('@/lib/blogScheduler');
    initBlogSyncScheduler();
  }
}
