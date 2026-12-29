import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { Purchase, Project } from '@/lib/models';
import { presignGet, isRustFSConfigured } from '@/lib/rustfs';

type Params = { params: Promise<{ token: string }> };

/**
 * GET /api/download/[token] — one-time download endpoint.
 *
 * The token is the unguessable capability issued after a successful
 * Paystack payment. On first use we:
 *   1. Verify the purchase is paid and the token hasn't been used.
 *   2. Mark the token as used (atomic-ish: re-check before serving).
 *   3. Redirect to a short-lived presigned RustFS URL for the zip.
 * Subsequent hits return 410 Gone.
 */
export async function GET(_req: NextRequest, { params }: Params) {
  try {
    if (!isRustFSConfigured()) {
      return NextResponse.json({ error: 'Download storage is not configured.' }, { status: 503 });
    }

    const dataSource = await connectDB();
    const purchaseRepo = dataSource.getRepository(Purchase);
    const projectRepo = dataSource.getRepository(Project);
    const { token } = await params;
    if (!/^[a-f0-9]{48}$/.test(token)) {
      return NextResponse.json({ error: 'Invalid download link.' }, { status: 404 });
    }

    const purchase = await purchaseRepo.findOne({ where: { downloadToken: token } });
    if (!purchase) {
      return NextResponse.json({ error: 'Download link not found.' }, { status: 404 });
    }
    if (purchase.status !== 'paid') {
      return NextResponse.json({ error: 'Payment not completed.' }, { status: 402 });
    }
    if (purchase.downloadTokenUsed) {
      return NextResponse.json(
        { error: 'This link has already been used. Use your purchase code to request a new link.' },
        { status: 410 },
      );
    }

    const project = await projectRepo.findOne({ where: { _id: purchase.projectId } });
    if (!project?.codeKey) {
      return NextResponse.json({ error: 'Code archive missing.' }, { status: 404 });
    }

    // Mark as used BEFORE redirecting — one-time semantics even if the
    // buyer refreshes or shares the link afterwards.
    purchase.downloadTokenUsed = true;
    purchase.downloadTokenUsedAt = new Date();
    await purchaseRepo.save(purchase);

    // Presigned URL valid for 5 minutes — long enough to start the download
    const url = await presignGet(project.codeKey, 300);
    return NextResponse.redirect(url, 302);
  } catch (e) {
    console.error('Download error:', e);
    return NextResponse.json({ error: 'Download failed.' }, { status: 500 });
  }
}
