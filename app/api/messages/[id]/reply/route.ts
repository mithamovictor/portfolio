import { NextRequest, NextResponse } from 'next/server';
import connectDB, { isUuid } from '@/lib/db';
import { ContactMessage } from '@/lib/models';
import { getSession } from '@/lib/auth';
import { sendEmail, baseEmailTemplate, isEmailConfigured } from '@/lib/email';

type Params = { params: Promise<{ id: string }> };

/**
 * POST /api/messages/[id]/reply — admin only.
 * Appends an admin reply to the thread, marks the message read, and
 * emails the sender a notification with a link back to their thread.
 */
export async function POST(req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  try {
    const dataSource = await connectDB();
    const messageRepo = dataSource.getRepository(ContactMessage);
    const { id } = await params;
    if (!isUuid(id)) return NextResponse.json({ error: 'Message not found.' }, { status: 404 });
    const { body } = await req.json();
    const reply = String(body || '').trim();
    if (!reply) return NextResponse.json({ error: 'Reply body is required.' }, { status: 400 });

    const msg = await messageRepo.findOne({ where: { _id: id } });
    if (!msg) return NextResponse.json({ error: 'Message not found.' }, { status: 404 });

    // Append the admin reply to the thread
    msg.replies.push({ from: 'admin', body: reply, createdAt: new Date() });
    msg.read = true;
    await messageRepo.save(msg);

    // Notify the sender by email with a link to their thread
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const threadUrl = `${siteUrl}/message/${msg.token}`;
    const esc = (s: string) =>
      s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    if (isEmailConfigured()) {
      await sendEmail(
        msg.email,
        'New reply — Victor Mithamo',
        baseEmailTemplate(
          'You have a new reply',
          `<p>Hi ${esc(msg.firstName)},</p>
           <p><strong>Victor replied:</strong></p>
           <p style="white-space:pre-wrap;background:#f6f6f6;padding:16px;border-radius:8px;">${esc(reply)}</p>
           <p><a href="${threadUrl}" style="display:inline-block;background:#f0523d;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">View full conversation</a></p>`,
        ),
      );
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('Reply error:', e);
    return NextResponse.json({ error: 'Failed to send reply.' }, { status: 500 });
  }
}
