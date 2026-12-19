import { NextRequest, NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'crypto';
import connectDB from '@/lib/db';
import { Purchase, Project } from '@/lib/models';
import { verifyTransaction, siteUrl } from '@/lib/paystack';
import { sendEmail, baseEmailTemplate, isEmailConfigured } from '@/lib/email';
import { randomBytes } from 'crypto';

/**
 * fulfillPurchase — shared by webhook and verify endpoint.
 * Marks the purchase paid, generates the unique proof-of-purchase code
 * and a one-time download token, then emails the buyer their link.
 * Idempotent: safe to call multiple times for the same reference.
 */
async function fulfillPurchase(reference: string): Promise<boolean> {
  await connectDB();
  const purchase = await Purchase.findOne({ paystackReference: reference });
  if (!purchase) return false;
  if (purchase.status === 'paid') return true; // already fulfilled

  // Ask Paystack for the authoritative transaction state
  const tx = await verifyTransaction(reference);
  if (!tx || tx.status !== 'success') return false;

  const project = await Project.findById(purchase.projectId);
  if (!project || !project.codeKey) return false;

  // Generate the unique code (proof of purchase) and one-time token
  const downloadCode = `VM-${randomBytes(4).toString('hex').toUpperCase()}`;
  const downloadToken = randomBytes(24).toString('hex');

  purchase.status = 'paid';
  purchase.downloadCode = downloadCode;
  purchase.downloadToken = downloadToken;
  purchase.downloadTokenUsed = false;
  await purchase.save();

  // Email the buyer their one-time download link
  const downloadUrl = `${siteUrl()}/api/download/${downloadToken}`;
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  if (isEmailConfigured()) {
    await sendEmail(
      purchase.email,
      `Your code is ready — ${purchase.projectTitle}`,
      baseEmailTemplate(
        'Purchase confirmed',
        `<p>Thanks for your purchase!</p>
         <p><strong>${esc(purchase.projectTitle)}</strong> — code <code>${downloadCode}</code></p>
         <p><a href="${downloadUrl}" style="display:inline-block;background:#f0523d;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600;">Download the code (zip)</a></p>
         <p style="color:#797979;font-size:13px;">This link works <strong>once only</strong>. If you need it again, use your code <strong>${downloadCode}</strong> to request a new link.</p>`,
      ),
    );
  }

  return true;
}

/**
 * GET /api/purchases/verify?reference=... — Paystack redirects the buyer
 * here after checkout. Verifies the transaction and fulfills the purchase.
 */
export async function GET(req: NextRequest) {
  try {
    const reference = new URL(req.url).searchParams.get('reference');
    if (!reference) return NextResponse.json({ error: 'Missing reference.' }, { status: 400 });

    const ok = await fulfillPurchase(reference);
    const purchase = await Purchase.findOne({ paystackReference: reference }).lean();

    if (ok) {
      return NextResponse.json({ ok: true, status: 'paid', downloadCode: purchase?.downloadCode });
    }
    return NextResponse.json({ ok: false, status: purchase?.status || 'pending' });
  } catch (e) {
    console.error('Purchase verify error:', e);
    return NextResponse.json({ error: 'Verification failed.' }, { status: 500 });
  }
}

/**
 * POST /api/purchases/webhook — Paystack server-to-server webhook.
 * Validates the x-paystack-signature HMAC before fulfilling.
 */
export async function POST(req: NextRequest) {
  try {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) return NextResponse.json({ error: 'Not configured.' }, { status: 503 });

    const rawBody = await req.text();
    const signature = req.headers.get('x-paystack-signature') || '';

    // HMAC-SHA512 of the raw body using the secret key
    const expected = createHmac('sha512', secret).update(rawBody).digest('hex');
    const a = Buffer.from(signature);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      return NextResponse.json({ error: 'Invalid signature.' }, { status: 401 });
    }

    const event = JSON.parse(rawBody);
    if (event.event === 'charge.success' && event.data?.reference) {
      await fulfillPurchase(event.data.reference);
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('Webhook error:', e);
    return NextResponse.json({ error: 'Webhook failed.' }, { status: 500 });
  }
}
