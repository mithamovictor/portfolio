import connectDB from '@/lib/db';
import { SiteContent, seedIfEmpty, DEFAULT_SITE_CONTENT, ISiteContent } from '@/lib/models';

/**
 * Read the site content document. On first startup seedIfEmpty() inserts the
 * DEFAULT_SITE_CONTENT document into MongoDB, so all fields (hero copy,
 * contact details, stats, services) live in the DB and are editable via the
 * portal — there is no hardcoded fallback content beyond DEFAULT_SITE_CONTENT.
 *
 * If MongoDB is unreachable (e.g. static build without MONGODB_URI), we return
 * DEFAULT_SITE_CONTENT so pages still render with sensible copy.
 */
export async function getSiteContent(): Promise<ISiteContent> {
  try {
    await connectDB();
    await seedIfEmpty();
    const doc = await SiteContent.findOne({ key: 'main' }).lean<ISiteContent>();
    return doc ?? { ...DEFAULT_SITE_CONTENT, updatedAt: new Date() };
  } catch (e) {
    console.error('getSiteContent failed, using defaults:', e);
    return { ...DEFAULT_SITE_CONTENT, updatedAt: new Date() };
  }
}
