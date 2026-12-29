/**
 * Next.js instrumentation hook — runs once when the server starts.
 * Connects to Postgres, synchronizes the schema, seeds first-run data,
 * then starts the daily dev.to → Postgres blog sync scheduler (02:00 GMT).
 * Only runs in the Node.js runtime (not edge).
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    try {
      const { default: connectDB } = await import('@/lib/db');
      const { seedIfEmpty } = await import('@/lib/models');
      const dataSource = await connectDB();
      await seedIfEmpty(dataSource);
      console.log('[db] Postgres connected and seeded');
    } catch (e) {
      console.error('[db] boot seed failed:', e);
    }

    try {
      const { ensureBucket } = await import('@/lib/rustfs');
      await ensureBucket();
      console.log('[storage] RustFS bucket ready');
    } catch (e) {
      console.error('[storage] bucket bootstrap failed:', e);
    }

    const { initBlogSyncScheduler } = await import('@/lib/blogScheduler');
    initBlogSyncScheduler();
  }
}
