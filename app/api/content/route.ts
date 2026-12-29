import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { SiteContent } from '@/lib/models';
import { getSession } from '@/lib/auth';

/**
 * GET /api/content — public. Returns the SiteContent row
 * (hero copy, socials, stats, services, Calendly URL).
 */
export async function GET() {
  try {
    const dataSource = await connectDB();
    const content = await dataSource.getRepository(SiteContent).findOne({ where: { key: 'main' } });
    return NextResponse.json({ content });
  } catch (e) {
    console.error('Content GET error:', e);
    return NextResponse.json({ error: 'Failed to load content.' }, { status: 500 });
  }
}

/**
 * PUT /api/content — admin only. Upserts the SiteContent row.
 * Only whitelisted fields may be updated.
 */
export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  try {
    const dataSource = await connectDB();
    const contentRepo = dataSource.getRepository(SiteContent);

    const body = await req.json();

    // Whitelist editable fields — never trust arbitrary keys from the client
    const allowed: Partial<SiteContent> = {};
    for (const key of [
      'heroTitle',
      'heroSubtitle',
      'about',
      'email',
      'phone',
      'github',
      'linkedin',
      'twitter',
      'calendlyUrl',
      'stats',
      'services',
    ] as const) {
      if (body[key] !== undefined) allowed[key] = body[key];
    }

    const existing = await contentRepo.findOne({ where: { key: 'main' } });
    const doc = existing
      ? await contentRepo.save(contentRepo.merge(existing, allowed))
      : await contentRepo.save(contentRepo.create({ key: 'main', ...allowed }));

    return NextResponse.json({ ok: true, content: doc });
  } catch (e) {
    console.error('Content PUT error:', e);
    return NextResponse.json({ error: 'Failed to update content.' }, { status: 500 });
  }
}
