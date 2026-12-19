import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { SiteContent, User, seedIfEmpty } from '@/lib/models';
import { getSession } from '@/lib/auth';

/**
 * Creates the first admin user from ADMIN_EMAIL / ADMIN_PASSWORD env vars.
 * No-op once any user exists — call inside admin-guarded routes.
 */
async function ensureAdminUser(): Promise<void> {
  const count = await User.countDocuments();
  if (count > 0) return;
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;
  const bcrypt = (await import('bcryptjs')).default;
  await User.create({
    email: email.toLowerCase(),
    name: 'Admin',
    passwordHash: await bcrypt.hash(password, 10),
  });
}

/**
 * GET /api/content — public. Returns the SiteContent document
 * (hero copy, socials, stats, services, Calendly URL).
 */
export async function GET() {
  try {
    await connectDB();
    await seedIfEmpty();
    const content = await SiteContent.findOne({ key: 'main' }).lean();
    return NextResponse.json({ content });
  } catch (e) {
    console.error('Content GET error:', e);
    return NextResponse.json({ error: 'Failed to load content.' }, { status: 500 });
  }
}

/**
 * PUT /api/content — admin only. Upserts the SiteContent document.
 * Only whitelisted fields may be updated.
 */
export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  try {
    await connectDB();
    await seedIfEmpty();
    await ensureAdminUser();

    const body = await req.json();

    // Whitelist editable fields — never trust arbitrary keys from the client
    const allowed: Record<string, unknown> = {};
    for (const key of [
      'heroTitle', 'heroSubtitle', 'about', 'email', 'phone',
      'github', 'linkedin', 'twitter', 'calendlyUrl', 'stats', 'services',
    ]) {
      if (body[key] !== undefined) allowed[key] = body[key];
    }

    const doc = await SiteContent.findOneAndUpdate(
      { key: 'main' },
      { $set: allowed },
      { upsert: true, new: true },
    ).lean();

    return NextResponse.json({ ok: true, content: doc });
  } catch (e) {
    console.error('Content PUT error:', e);
    return NextResponse.json({ error: 'Failed to update content.' }, { status: 500 });
  }
}
