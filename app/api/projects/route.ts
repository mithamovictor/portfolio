import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { Project, seedIfEmpty, IProject } from '@/lib/models';
import { getSession } from '@/lib/auth';

/**
 * GET /api/projects — public list of projects.
 * Query params:
 *   ?featured=true  → only featured projects (homepage)
 *   ?downloadable=true → only projects with downloadable code
 */
export async function GET(req: NextRequest) {
  try {
    await connectDB();
    await seedIfEmpty();

    const { searchParams } = new URL(req.url);
    const filter: Record<string, unknown> = { visible: { $ne: false } };
    if (searchParams.get('featured') === 'true') filter.featured = true;
    if (searchParams.get('downloadable') === 'true') filter.downloadable = true;

    const projects = await Project.find(filter).sort({ order: 1, createdAt: -1 }).lean<IProject[]>();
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
    await connectDB();
    const body = await req.json();
    if (!body.title) {
      return NextResponse.json({ error: 'Title is required.' }, { status: 400 });
    }

    // Whitelist fields so clients can't inject arbitrary props
    const project = await Project.create({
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
    });

    return NextResponse.json({ ok: true, project }, { status: 201 });
  } catch (e) {
    console.error('Project create error:', e);
    return NextResponse.json({ error: 'Failed to create project.' }, { status: 500 });
  }
}
