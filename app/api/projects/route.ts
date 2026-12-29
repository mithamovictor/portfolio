import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { Project } from '@/lib/models';
import { getSession } from '@/lib/auth';
import type { FindOptionsWhere } from 'typeorm';

/**
 * GET /api/projects — public list of projects.
 * Query params:
 *   ?featured=true  → only featured projects (homepage)
 *   ?downloadable=true → only projects with downloadable code
 */
export async function GET(req: NextRequest) {
  try {
    const dataSource = await connectDB();
    const projectRepo = dataSource.getRepository(Project);

    const { searchParams } = new URL(req.url);
    const where: FindOptionsWhere<Project> = { visible: true };
    if (searchParams.get('featured') === 'true') where.featured = true;
    if (searchParams.get('downloadable') === 'true') where.downloadable = true;

    const projects = await projectRepo.find({
      where,
      order: { order: 'ASC', createdAt: 'DESC' },
    });
    return NextResponse.json({ projects });
  } catch (e) {
    console.error('Projects GET error:', e);
    return NextResponse.json({ error: 'Failed to load projects.' }, { status: 500 });
  }
}

/**
 * POST /api/projects — admin only. Creates a project.
 * Body: { title, year, image, problem, solution, stack, outcome, link,
 *         featured, downloadable, price, order }
 */
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  try {
    const dataSource = await connectDB();
    const projectRepo = dataSource.getRepository(Project);
    const body = await req.json();
    if (!body.title) {
      return NextResponse.json({ error: 'Title is required.' }, { status: 400 });
    }

    // Whitelist fields so clients can't inject arbitrary props
    const project = await projectRepo.save(
      projectRepo.create({
        title: body.title,
        year: body.year || '',
        image: body.image || '',
        problem: body.problem || '',
        solution: body.solution || '',
        stack: body.stack || '',
        outcome: body.outcome || '',
        link: body.link || '#',
        featured: Boolean(body.featured),
        downloadable: Boolean(body.downloadable),
        visible: body.visible !== false,
        price: Number(body.price) || 0,
        order: Number(body.order) || 0,
      }),
    );

    return NextResponse.json({ ok: true, project }, { status: 201 });
  } catch (e) {
    console.error('Project create error:', e);
    return NextResponse.json({ error: 'Failed to create project.' }, { status: 500 });
  }
}
