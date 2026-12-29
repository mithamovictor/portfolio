import { NextRequest, NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'crypto';
import connectDB from '@/lib/db';
import { Purchase, CartOrder, Project } from '@/lib/models';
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
  const dataSource = await connectDB();
  const purchaseRepo = dataSource.getRepository(Purchase);
  const projectRepo = dataSource.getRepository(Project);
  const purchase = await purchaseRepo.findOne({ where: { paystackReference: reference } });
  if (!purchase) return false;
  if (purchase.status === 'paid') return true; // already fulfilled

  // Ask Paystack for the authoritative transaction state
  const tx = await verifyTransaction(reference);
  if (!tx || tx.status !== 'success') return false;

  const project = await projectRepo.findOne({ where: { _id: purchase.projectId } });
  if (!project || !project.codeKey) return false;

  // Generate the unique code (proof of purchase) and one-time token
  const downloadCode = `VM-${randomBytes(4).toString('hex').toUpperCase()}`;
  const downloadToken = randomBytes(24).toString('hex');

  purchase.status = 'paid';
  purchase.downloadCode = downloadCode;
  purchase.downloadToken = downloadToken;
  purchase.downloadTokenUsed = false;
  await purchaseRepo.save(purchase);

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
 * fulfillCartOrder — counterpart to fulfillPurchase for multi-item
 * checkouts. Verifies the single Paystack transaction, then creates one
 * paid Purchase per cart item (each with its own proof-of-purchase code
 * and one-time download token) and emails the buyer all their links in
 * a single message. Idempotent via the CartOrder status check.
 */
async function fulfillCartOrder(reference: string): Promise<boolean> {
  const dataSource = await connectDB();
  const orderRepo = dataSource.getRepository(CartOrder);
  const purchaseRepo = dataSource.getRepository(Purchase);
  const order = await orderRepo.findOne({ where: { paystackReference: reference } });
  if (!order) return false;
  if (order.status === 'paid') return true; // already fulfilled

  const tx = await verifyTransaction(reference);
  if (!tx || tx.status !== 'success') return false;

  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  // One Purchase doc per item — reuses the existing one-time download flow
  const fulfilled: { title: string; code: string; url: string }[] = [];
  for (const [i, item] of order.items.entries()) {
    const downloadCode = `VM-${randomBytes(4).toString('hex').toUpperCase()}`;
    const downloadToken = randomBytes(24).toString('hex');
    await purchaseRepo.save(
      purchaseRepo.create({
        projectId: item.projectId,
        projectTitle: item.projectTitle,
        email: order.email,
        amount: item.amount,
        currency: order.currency || 'USD',
        // Suffix keeps paystackReference unique per item while tracing to the cart ref
        paystackReference: `${reference}-${i}`,
        status: 'paid',
        downloadCode,
        downloadToken,
        downloadTokenUsed: false,
      }),
    );
    fulfilled.push({
      title: item.projectTitle,
      code: downloadCode,
      url: `${siteUrl()}/api/download/${downloadToken}`,
    });
  }

  order.status = 'paid';
  await orderRepo.save(order);

  if (isEmailConfigured() && fulfilled.length > 0) {
    const rows = fulfilled
      .map(
        (f) =>
          `<p style="margin:14px 0;"><strong>${esc(f.title)}</strong><br/>
           Code: <code>${f.code}</code><br/>
           <a href="${f.url}" style="display:inline-block;margin-top:6px;background:#f0523d;color:#fff;padding:10px 22px;border-radius:8px;text-decoration:none;font-weight:600;">Download (one-time link)</a></p>`,
      )
      .join('');
    await sendEmail(
      order.email,
      `Your ${fulfilled.length} code${fulfilled.length > 1 ? 's are' : ' is'} ready`,
      baseEmailTemplate(
        'Purchase confirmed',
        `<p>Thanks for your purchase!</p>${rows}
         <p style="color:#797979;font-size:13px;">Each link works <strong>once only</strong>. Use the purchase codes above to request a new link anytime.</p>`,
      ),
    );
  }

  return true;
}

/**
 * GET /api/purchases/verify?reference=... — Paystack redirects the buyer
 * here after checkout. Verifies the transaction and fulfills the purchase
 * (single item or cart order).
 */
export async function GET(req: NextRequest) {
  try {
    const reference = new URL(req.url).searchParams.get('reference');
    if (!reference) return NextResponse.json({ error: 'Missing reference.' }, { status: 400 });

    // Single-item purchases and cart orders share this endpoint — cart
    // references start with "vm-cart-"
    const ok = reference.startsWith('vm-cart-') ? await fulfillCartOrder(reference) : await fulfillPurchase(reference);
    const dataSource = await connectDB();
    const purchase = await dataSource.getRepository(Purchase).findOne({ where: { paystackReference: reference } });
    const cartOrder = await dataSource.getRepository(CartOrder).findOne({ where: { paystackReference: reference } });

    if (ok) {
      return NextResponse.json({
        ok: true,
        status: 'paid',
        downloadCode: purchase?.downloadCode,
        items: cartOrder?.items.length,
      });
    }
    return NextResponse.json({
      ok: false,
      status: purchase?.status || cartOrder?.status || 'pending',
    });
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
      const ref = event.data.reference as string;
      // Webhook covers both single purchases and cart orders
      if (ref.startsWith('vm-cart-')) await fulfillCartOrder(ref);
      else await fulfillPurchase(ref);
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('Webhook error:', e);
    return NextResponse.json({ error: 'Webhook failed.' }, { status: 500 });
  }
}
