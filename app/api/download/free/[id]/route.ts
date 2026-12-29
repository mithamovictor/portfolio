import { NextRequest, NextResponse } from 'next/server';
import connectDB, { isUuid } from '@/lib/db';
import { Project } from '@/lib/models';
import { presignGet, isRustFSConfigured } from '@/lib/rustfs';

type Params = { params: Promise<{ id: string }> };

/**
 * GET /api/download/free/[id] — free code download.
 * Only works for projects flagged downloadable with price 0 (or null).
 * Paid projects must go through the Paystack purchase flow instead —
 * this route refuses to serve them.
 */
export async function GET(_req: NextRequest, { params }: Params) {
  try {
    if (!isRustFSConfigured()) {
      return NextResponse.json({ error: 'Download storage is not configured.' }, { status: 503 });
    }

    const dataSource = await connectDB();
    const { id } = await params;
    if (!isUuid(id)) {
      return NextResponse.json({ error: 'No free download available for this project.' }, { status: 404 });
    }
    const project = await dataSource.getRepository(Project).findOne({ where: { _id: id } });

    if (!project || !project.downloadable || !project.codeKey) {
      return NextResponse.json({ error: 'No free download available for this project.' }, { status: 404 });
    }
    if (project.price && project.price > 0) {
      // Paid product — redirect users to the purchase flow
      return NextResponse.json({ error: 'This code requires purchase.', purchase: true }, { status: 402 });
    }

    const url = await presignGet(project.codeKey, 300);
    return NextResponse.redirect(url, 302);
  } catch (e) {
    console.error('Free download error:', e);
    return NextResponse.json({ error: 'Download failed.' }, { status: 500 });
  }
}
