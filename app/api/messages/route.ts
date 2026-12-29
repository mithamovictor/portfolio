import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { ContactMessage } from '@/lib/models';
import { getSession } from '@/lib/auth';

/**
 * GET /api/messages — admin only. Lists contact messages, newest first.
 */
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  try {
    const dataSource = await connectDB();
    const messages = await dataSource.getRepository(ContactMessage).find({
      order: { createdAt: 'DESC' },
      take: 200,
    });
    return NextResponse.json({ messages });
  } catch (e) {
    console.error('Messages GET error:', e);
    return NextResponse.json({ error: 'Failed to load messages.' }, { status: 500 });
  }
}
