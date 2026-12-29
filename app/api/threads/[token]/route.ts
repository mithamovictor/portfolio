import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { ContactMessage } from '@/lib/models';

type Params = { params: Promise<{ token: string }> };

/**
 * GET /api/threads/[token] — public. Returns a contact thread by its
 * unguessable token. No auth needed because the token itself is the
 * capability (128-bit random, only shared with the sender).
 */
export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const dataSource = await connectDB();
    const { token } = await params;
    if (!/^[a-f0-9]{48}$/.test(token)) {
      return NextResponse.json({ error: 'Invalid thread.' }, { status: 404 });
    }
    const msg = await dataSource.getRepository(ContactMessage).findOne({ where: { token } });
    if (!msg) return NextResponse.json({ error: 'Thread not found.' }, { status: 404 });

    // Never leak the token back or internal fields beyond what's needed
    return NextResponse.json({
      thread: {
        firstName: msg.firstName,
        email: msg.email,
        message: msg.message,
        replies: msg.replies,
        createdAt: msg.createdAt,
      },
    });
  } catch (e) {
    console.error('Thread GET error:', e);
    return NextResponse.json({ error: 'Failed to load thread.' }, { status: 500 });
  }
}
