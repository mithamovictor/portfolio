import { NextRequest, NextResponse } from 'next/server';
import connectDB, { isUuid } from '@/lib/db';
import { Project } from '@/lib/models';
import { getSession } from '@/lib/auth';
import { putObject, isRustFSConfigured, deleteObject } from '@/lib/rustfs';
import { randomBytes } from 'crypto';

type Params = { params: Promise<{ id: string }> };

/** Max upload size for code archives (50 MB) */
const MAX_ZIP_BYTES = 50 * 1024 * 1024;

/**
 * POST /api/projects/[id]/code — admin only.
 * Accepts multipart/form-data with a `file` field (zip). Uploads it to
 * RustFS under `code/<projectId>-<random>.zip`, stores the object key on
 * the project, and marks the project downloadable.
 *
 * DELETE removes the stored archive.
 */
export async function POST(req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  if (!isRustFSConfigured()) {
    return NextResponse.json({ error: 'RustFS is not configured.' }, { status: 503 });
  }

  try {
    const dataSource = await connectDB();
    const projectRepo = dataSource.getRepository(Project);
    const { id } = await params;
    if (!isUuid(id)) return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    const project = await projectRepo.findOne({ where: { _id: id } });
    if (!project) return NextResponse.json({ error: 'Project not found.' }, { status: 404 });

    const formData = await req.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file uploaded.' }, { status: 400 });
    }
    if (file.size > MAX_ZIP_BYTES) {
      return NextResponse.json({ error: 'File too large (max 50 MB).' }, { status: 413 });
    }
    if (!file.name.toLowerCase().endsWith('.zip')) {
      return NextResponse.json({ error: 'Only .zip files are accepted.' }, { status: 400 });
    }

    // Store under a unique key; delete any previous archive first
    const key = `code/${project._id.toString()}-${randomBytes(6).toString('hex')}.zip`;
    const buffer = Buffer.from(await file.arrayBuffer());
    await putObject(key, buffer, 'application/zip');

    if (project.codeKey) {
      try {
        await deleteObject(project.codeKey);
      } catch {
        /* best-effort cleanup of the old object */
      }
    }

    project.codeKey = key;
    project.downloadable = true;
    await projectRepo.save(project);

    return NextResponse.json({ ok: true, codeKey: key });
  } catch (e) {
    console.error('Code upload error:', e);
    return NextResponse.json({ error: 'Upload failed.' }, { status: 500 });
  }
}

/**
 * DELETE /api/projects/[id]/code — admin only. Removes the archive.
 */
export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  try {
    const dataSource = await connectDB();
    const projectRepo = dataSource.getRepository(Project);
    const { id } = await params;
    if (!isUuid(id)) return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    const project = await projectRepo.findOne({ where: { _id: id } });
    if (!project) return NextResponse.json({ error: 'Project not found.' }, { status: 404 });

    if (project.codeKey && isRustFSConfigured()) {
      await deleteObject(project.codeKey).catch(() => {});
    }
    project.codeKey = null;
    await projectRepo.save(project);

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('Code delete error:', e);
    return NextResponse.json({ error: 'Failed to remove code.' }, { status: 500 });
  }
}
