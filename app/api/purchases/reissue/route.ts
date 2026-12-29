import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { Purchase } from '@/lib/models';
import { sendEmail, baseEmailTemplate, isEmailConfigured } from '@/lib/email';
import { siteUrl } from '@/lib/paystack';
import { randomBytes } from 'crypto';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/purchases/reissue — buyer self-service.
 * If a buyer lost their one-time link, they can prove ownership with
 * their purchase code + email and receive a fresh one-time link.
 * Body: { code, email }
 */
export async function POST(req: NextRequest) {
  try {
    const { code, email } = await req.json();
    const cleanCode = String(code || '')
      .trim()
      .toUpperCase();
    const cleanEmail = String(email || '')
      .trim()
      .toLowerCase();

    if (!cleanCode || !EMAIL_RE.test(cleanEmail)) {
      return NextResponse.json({ error: 'Purchase code and valid email are required.' }, { status: 400 });
    }

    const dataSource = await connectDB();
    const purchaseRepo = dataSource.getRepository(Purchase);
    const purchase = await purchaseRepo.findOne({
      where: {
        downloadCode: cleanCode,
        email: cleanEmail,
        status: 'paid',
      },
    });

    // Generic failure — don't reveal whether the code exists
    if (!purchase) {
      return NextResponse.json({ error: 'No matching purchase found.' }, { status: 404 });
    }

    // Issue a fresh one-time token and email it
    purchase.downloadToken = randomBytes(24).toString('hex');
    purchase.downloadTokenUsed = false;
    purchase.downloadTokenUsedAt = null;
    await purchaseRepo.save(purchase);

    const downloadUrl = `${siteUrl()}/api/download/${purchase.downloadToken}`;
    const esc = (s: string) =>
      s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    if (isEmailConfigured()) {
      await sendEmail(
        purchase.email,
        `New download link — ${purchase.projectTitle}`,
        baseEmailTemplate(
          'Your new download link',
          `<p>Here's a fresh one-time download link for <strong>${esc(purchase.projectTitle)}</strong>:</p>
           <p><a href="${downloadUrl}" style="display:inline-block;background:#f0523d;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600;">Download the code (zip)</a></p>
           <p style="color:#797979;font-size:13px;">This link works <strong>once only</strong>.</p>`,
        ),
      );
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('Reissue error:', e);
    return NextResponse.json({ error: 'Could not reissue link.' }, { status: 500 });
  }
}
