import { Injectable, OnModuleInit } from '@nestjs/common';
import { connectDB, seedIfEmpty, ensureBucket, initBlogSyncScheduler } from '@portfolio/shared';

/**
 * Boot hook — replaces Next.js instrumentation.ts. On API start:
 *   1. Connect to Postgres (TypeORM synchronize creates/alters tables).
 *   2. Seed first-run data (admin user, projects, site content).
 *   3. Ensure the RustFS bucket exists.
 *   4. Start the daily dev.to → Postgres blog sync scheduler.
 */
@Injectable()
export class BootService implements OnModuleInit {
  async onModuleInit() {
    try {
      const dataSource = await connectDB();
      await seedIfEmpty(dataSource);
      console.log('[db] Postgres connected and seeded');
    } catch (e) {
      console.error('[db] boot seed failed:', e);
    }

    try {
      await ensureBucket();
      console.log('[storage] RustFS bucket ready');
    } catch (e) {
      console.error('[storage] bucket bootstrap failed:', e);
    }

    initBlogSyncScheduler();
  }
}
