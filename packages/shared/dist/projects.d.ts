import { IProject } from './models';
/**
 * Fetch projects from Postgres.
 * - `featuredOnly` limits to featured items (homepage).
 * - `includeHidden` is reserved for the portal; public callers never pass it.
 * Returns a plain serializable array sorted by `order`.
 */
export declare function getProjects(opts?: {
  featuredOnly?: boolean;
  recent?: boolean;
  includeHidden?: boolean;
  limit?: number;
}): Promise<IProject[]>;
/**
 * Paginated page of visible projects for /projects — same filter/sort as
 * getProjects() (manual `order`), with skip/limit + total count.
 */
export declare function getProjectsPage(page?: number): Promise<{
  items: IProject[];
  total: number;
  totalPages: number;
}>;
