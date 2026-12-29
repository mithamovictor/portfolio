import connectDB from '@/lib/db';
import { Project, seedIfEmpty, IProject } from '@/lib/models';

/**
 * Fetch projects from MongoDB.
 * - `featuredOnly` limits to featured items (homepage).
 * - `includePrivate` is reserved for the portal; public callers never pass it.
 * Returns a plain serializable array sorted by `order`.
 */
export async function getProjects(
  opts: { featuredOnly?: boolean; recent?: boolean; includeHidden?: boolean; limit?: number } = {},
): Promise<IProject[]> {
  try {
    await connectDB();
    await seedIfEmpty();
    const query: Record<string, unknown> = {};
    if (opts.featuredOnly) query.featured = true;
    // Hidden projects are excluded everywhere unless explicitly requested
    // (portal/admin views pass includeHidden).
    if (!opts.includeHidden) query.visible = { $ne: false };
    // `recent` sorts by year descending (newest first) — used by the
    // homepage "last 4 projects" strip. Default order is manual `order`.
    const sort: Record<string, 1 | -1> = opts.recent ? { year: -1, order: -1 } : { order: 1, createdAt: -1 };
    let q = Project.find(query).sort(sort).lean<IProject[]>();
    if (opts.limit) q = q.limit(opts.limit);
    return await q.exec();
  } catch (e) {
    console.error('getProjects failed:', e);
    return [];
  }
}

const PROJECTS_PER_PAGE = 10;

/**
 * Paginated page of visible projects for /projects — same filter/sort as
 * getProjects() (manual `order`), with skip/limit + total count.
 */
export async function getProjectsPage(page = 1): Promise<{ items: IProject[]; total: number; totalPages: number }> {
  try {
    await connectDB();
    await seedIfEmpty();
    const query = { visible: { $ne: false } };
    const [items, total] = await Promise.all([
      Project.find(query)
        .sort({ order: 1, createdAt: -1 })
        .skip((Math.max(1, page) - 1) * PROJECTS_PER_PAGE)
        .limit(PROJECTS_PER_PAGE)
        .lean<IProject[]>()
        .exec(),
      Project.countDocuments(query),
    ]);
    return {
      items,
      total,
      totalPages: Math.max(1, Math.ceil(total / PROJECTS_PER_PAGE)),
    };
  } catch (e) {
    console.error('getProjectsPage failed:', e);
    return { items: [], total: 0, totalPages: 1 };
  }
}
