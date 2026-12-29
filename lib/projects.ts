import connectDB from '@/lib/db';
import { Project, IProject } from '@/lib/models';
import type { FindOptionsWhere } from 'typeorm';

/**
 * Fetch projects from Postgres.
 * - `featuredOnly` limits to featured items (homepage).
 * - `includeHidden` is reserved for the portal; public callers never pass it.
 * Returns a plain serializable array sorted by `order`.
 */
export async function getProjects(
  opts: { featuredOnly?: boolean; recent?: boolean; includeHidden?: boolean; limit?: number } = {},
): Promise<IProject[]> {
  try {
    const dataSource = await connectDB();
    const projectRepo = dataSource.getRepository(Project);
    const where: FindOptionsWhere<Project> = {};
    if (opts.featuredOnly) where.featured = true;
    // Hidden projects are excluded everywhere unless explicitly requested
    // (portal/admin views pass includeHidden).
    if (!opts.includeHidden) where.visible = true;

    const projects = await projectRepo.find({
      where,
      // `recent` sorts by year descending (newest first) — used by the
      // homepage "last 4 projects" strip. Default order is manual `order`.
      order: opts.recent ? { year: 'DESC', order: 'DESC' } : { order: 'ASC', createdAt: 'DESC' },
      take: opts.limit,
    });
    return projects;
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
    const dataSource = await connectDB();
    const projectRepo = dataSource.getRepository(Project);
    const where: FindOptionsWhere<Project> = { visible: true };
    const safePage = Math.max(1, page);
    const [items, total] = await Promise.all([
      projectRepo.find({
        where,
        order: { order: 'ASC', createdAt: 'DESC' },
        skip: (safePage - 1) * PROJECTS_PER_PAGE,
        take: PROJECTS_PER_PAGE,
      }),
      projectRepo.count({ where }),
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
