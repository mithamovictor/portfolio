import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import connectDB from '@/lib/db';
import { Project, CartOrder } from '@/lib/models';
import { initializeTransaction, isPaystackConfigured, siteUrl } from '@/lib/paystack';
import mongoose from 'mongoose';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/purchases/init-cart — start ONE Paystack checkout covering
 * multiple projects (the shopping cart).
 *
 * Body: { email, projectIds: string[] }
 * Flow:
 *   1. Validate every project is downloadable, priced > 0 and has a zip.
 *   2. Prices are always taken from the database — never trust the client.
 *   3. Create a pending CartOrder with a unique reference, then initialize
 *      a single Paystack transaction for the summed total (USD).
 * On payment, /api/purchases/verify fulfills the order by creating one
 * Purchase per item, each with its own code + one-time download token.
 */
export async function POST(req: NextRequest) {
  try {
    if (!isPaystackConfigured()) {
      return NextResponse.json({ error: 'Payments are not configured yet.' }, { status: 503 });
    }

    const { email, projectIds } = await req.json();
    const cleanEmail = String(email || '')
      .trim()
      .toLowerCase();

    if (!Array.isArray(projectIds) || projectIds.length === 0) {
      return NextResponse.json({ error: 'Your cart is empty.' }, { status: 400 });
    }
    if (!EMAIL_RE.test(cleanEmail)) {
      return NextResponse.json({ error: 'A valid email is required to receive your download links.' }, { status: 400 });
    }

    // Dedupe ids and drop anything that isn't a valid ObjectId
    const ids = [...new Set(projectIds.filter((id) => mongoose.isValidObjectId(id)))];
    if (ids.length === 0) {
      return NextResponse.json({ error: 'Your cart is empty.' }, { status: 400 });
    }

    await connectDB();
    const projects = await Project.find({ _id: { $in: ids } });
    if (projects.length !== ids.length) {
      return NextResponse.json({ error: 'Some items in your cart no longer exist.' }, { status: 400 });
    }

    // Every cart item must be a paid downloadable project with a zip
    const invalid = projects.filter((p) => !p.downloadable || !p.codeKey || !p.price || p.price <= 0);
    if (invalid.length > 0) {
      return NextResponse.json(
        { error: `Not purchasable: ${invalid.map((p) => p.title).join(', ')}` },
        { status: 400 },
      );
    }

    const items = projects.map((p) => ({
      projectId: p._id as mongoose.Types.ObjectId,
      projectTitle: p.title,
      amount: p.price,
    }));
    const total = items.reduce((sum, i) => sum + i.amount, 0);
    const reference = `vm-cart-${randomBytes(8).toString('hex')}`;

    await CartOrder.create({
      email: cleanEmail,
      items,
      total,
      currency: 'USD',
      paystackReference: reference,
      status: 'pending',
    });

    const callbackUrl = `${siteUrl()}/download?reference=${reference}`;
    const { authorizationUrl } = await initializeTransaction({
      email: cleanEmail,
      amountUsd: total,
      reference,
      callbackUrl,
      metadata: { cart: true, items: items.map((i) => i.projectTitle) },
    });

    return NextResponse.json({ ok: true, authorizationUrl });
  } catch (e) {
    console.error('Cart init error:', e);
    return NextResponse.json({ error: 'Could not start checkout. Please try again.' }, { status: 500 });
  }
}
