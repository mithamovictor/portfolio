import connectDB from '@/lib/db';
import { Project, seedIfEmpty, IProject } from '@/lib/models';

/**
 * Fetch projects from MongoDB.
 * - `featuredOnly` limits to featured items (homepage).
 * - `includePrivate` is reserved for the portal; public callers never pass it.
 * Returns a plain serializable array sorted by `order`.
 */
export async function getProjects(opts: { featuredOnly?: boolean; limit?: number } = {}): Promise<IProject[]> {
  try {
    await connectDB();
    await seedIfEmpty();
    const query = opts.featuredOnly ? { featured: true } : {};
    let q = Project.find(query).sort({ order: 1, createdAt: -1 }).lean<IProject[]>();
    if (opts.limit) q = q.limit(opts.limit);
    return await q.exec();
  } catch (e) {
    console.error('getProjects failed:', e);
    return [];
  }
}
