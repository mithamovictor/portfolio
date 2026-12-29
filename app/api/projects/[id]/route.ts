import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { Project } from '@/lib/models';
import { getSession } from '@/lib/auth';
import { deleteObject, isRustFSConfigured } from '@/lib/rustfs';

type Params = { params: Promise<{ id: string }> };

/**
 * PUT /api/projects/[id] — admin only. Updates a project.
 */
export async function PUT(req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  try {
    await connectDB();
    const { id } = await params;
    const body = await req.json();

    const allowed: Record<string, unknown> = {};
    for (const key of [
      'title',
      'year',
      'image',
      'problem',
      'solution',
      'stack',
      'outcome',
      'link',
      'featured',
      'downloadable',
      'visible',
      'price',
      'order',
      'codeKey',
    ]) {
      if (body[key] !== undefined) allowed[key] = body[key];
    }
    if (body.price !== undefined) allowed.price = Number(body.price) || 0;
    if (body.order !== undefined) allowed.order = Number(body.order) || 0;

    const project = await Project.findByIdAndUpdate(id, { $set: allowed }, { new: true });
    if (!project) return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    return NextResponse.json({ ok: true, project });
  } catch (e) {
    console.error('Project update error:', e);
    return NextResponse.json({ error: 'Failed to update project.' }, { status: 500 });
  }
}

/**
 * DELETE /api/projects/[id] — admin only. Removes the project and its
 * code archive from RustFS (best-effort).
 */
export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  try {
    await connectDB();
    const { id } = await params;
    const project = await Project.findByIdAndDelete(id);
    if (!project) return NextResponse.json({ error: 'Project not found.' }, { status: 404 });

    // Clean up the stored zip in RustFS if one exists
    if (project.codeKey && isRustFSConfigured()) {
      try {
        await deleteObject(project.codeKey);
      } catch (e) {
        console.warn('Failed to delete RustFS object:', project.codeKey, e);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('Project delete error:', e);
    return NextResponse.json({ error: 'Failed to delete project.' }, { status: 500 });
  }
}
