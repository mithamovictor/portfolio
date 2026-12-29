import connectDB from '@/lib/db';
import { SiteContent, DEFAULT_SITE_CONTENT, ISiteContent } from '@/lib/models';

/**
 * Read the site content row. On app boot the seed inserts
 * DEFAULT_SITE_CONTENT into Postgres, so all fields (hero copy,
 * contact details, stats, services) live in the DB and are editable via the
 * portal — there is no hardcoded fallback content beyond DEFAULT_SITE_CONTENT.
 *
 * If Postgres is unreachable (e.g. static build without DATABASE_URL), we return
 * DEFAULT_SITE_CONTENT so pages still render with sensible copy.
 */
export async function getSiteContent(): Promise<ISiteContent> {
  try {
    const dataSource = await connectDB();
    const content = await dataSource.getRepository(SiteContent).findOne({ where: { key: 'main' } });
    return content ?? { ...DEFAULT_SITE_CONTENT, updatedAt: new Date() };
  } catch (e) {
    console.error('getSiteContent failed, using defaults:', e);
    return { ...DEFAULT_SITE_CONTENT, updatedAt: new Date() };
  }
}
