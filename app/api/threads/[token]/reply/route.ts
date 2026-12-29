import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { ContactMessage } from '@/lib/models';
import { sendEmail, baseEmailTemplate, isEmailConfigured } from '@/lib/email';
import { getSession } from '@/lib/auth';

type Params = { params: Promise<{ token: string }> };

/**
 * POST /api/threads/[token]/reply — two-way messaging.
 * - If the caller is the admin (JWT cookie), the reply is from 'admin'.
 * - Otherwise it's a client reply on their own thread.
 * Either way the other party gets an email notification.
 */
export async function POST(req: NextRequest, { params }: Params) {
  try {
    const dataSource = await connectDB();
    const messageRepo = dataSource.getRepository(ContactMessage);
    const { token } = await params;
    if (!/^[a-f0-9]{48}$/.test(token)) {
      return NextResponse.json({ error: 'Invalid thread.' }, { status: 404 });
    }
    const msg = await messageRepo.findOne({ where: { token } });
    if (!msg) return NextResponse.json({ error: 'Thread not found.' }, { status: 404 });

    const { body } = await req.json();
    const reply = String(body || '').trim();
    if (!reply) return NextResponse.json({ error: 'Reply body is required.' }, { status: 400 });

    // Admin replies via portal take precedence; everyone else is the client
    const session = await getSession();
    const from = session ? 'admin' : 'client';

    msg.replies.push({ from, body: reply, createdAt: new Date() });
    await messageRepo.save(msg);

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const threadUrl = `${siteUrl}/message/${token}`;
    const ownerEmail = process.env.PORTFOLIO_OWNER_EMAIL || process.env.BREVO_FROM_EMAIL || 'hello@mithamo.cc';
    const esc = (s: string) =>
      s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    if (isEmailConfigured()) {
      if (from === 'client') {
        // Notify the owner that the client replied
        await sendEmail(
          ownerEmail,
          `Reply from ${msg.firstName} ${msg.lastName}`,
          baseEmailTemplate(
            'New reply on contact thread',
            `<p><strong>${esc(msg.firstName)} ${esc(msg.lastName)}</strong> replied:</p>
             <p style="white-space:pre-wrap;background:#f6f6f6;padding:16px;border-radius:8px;">${esc(reply)}</p>
             <p><a href="${siteUrl}/portal/messages" style="color:#f0523d;font-weight:600;">View in portal →</a></p>`,
          ),
        );
      } else {
        // Notify the client that the owner replied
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
    }

    return NextResponse.json({ ok: true, from });
  } catch (e) {
    console.error('Thread reply error:', e);
    return NextResponse.json({ error: 'Failed to send reply.' }, { status: 500 });
  }
}
