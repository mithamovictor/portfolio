import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import connectDB, { isUuid } from '@/lib/db';
import { Project, Purchase } from '@/lib/models';
import { initializeTransaction, isPaystackConfigured, siteUrl } from '@/lib/paystack';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/purchases/init — start a Paystack payment for a project's
 * code archive.
 *
 * Body: { projectId, email }
 * Flow:
 *   1. Validate project is downloadable and has a price > 0.
 *   2. Create a pending Purchase with a unique reference.
 *   3. Initialize a Paystack transaction and return the checkout URL.
 * The purchase is only marked `paid` by the webhook or verify endpoint.
 */
export async function POST(req: NextRequest) {
  try {
    if (!isPaystackConfigured()) {
      return NextResponse.json({ error: 'Payments are not configured yet.' }, { status: 503 });
    }

    const { projectId, email } = await req.json();
    const cleanEmail = String(email || '')
      .trim()
      .toLowerCase();

    if (!projectId) return NextResponse.json({ error: 'projectId is required.' }, { status: 400 });
    if (!EMAIL_RE.test(cleanEmail)) {
      return NextResponse.json({ error: 'A valid email is required to receive your download link.' }, { status: 400 });
    }

    const dataSource = await connectDB();
    if (!isUuid(String(projectId))) {
      return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    }
    const project = await dataSource.getRepository(Project).findOne({ where: { _id: String(projectId) } });
    if (!project) return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    if (!project.downloadable || !project.codeKey) {
      return NextResponse.json({ error: 'This project has no downloadable code.' }, { status: 400 });
    }
    if (!project.price || project.price <= 0) {
      return NextResponse.json({ error: 'This code is free — use the free download instead.' }, { status: 400 });
    }

    // Unique Paystack reference for this attempt
    const reference = `vm-${project._id.toString().slice(-6)}-${randomBytes(8).toString('hex')}`;

    await dataSource.getRepository(Purchase).save(
      dataSource.getRepository(Purchase).create({
        projectId: project._id,
        projectTitle: project.title,
        email: cleanEmail,
        amount: project.price,
        currency: 'USD',
        paystackReference: reference,
        status: 'pending',
      }),
    );

    const callbackUrl = `${siteUrl()}/download?reference=${reference}`;
    const { authorizationUrl } = await initializeTransaction({
      email: cleanEmail,
      amountUsd: project.price,
      reference,
      callbackUrl,
      metadata: { projectId: project._id.toString(), projectTitle: project.title },
    });

    return NextResponse.json({ ok: true, authorizationUrl });
  } catch (e) {
    console.error('Purchase init error:', e);
    return NextResponse.json({ error: 'Could not start payment. Please try again.' }, { status: 500 });
  }
}
