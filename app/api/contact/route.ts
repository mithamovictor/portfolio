import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import connectDB from '@/lib/db';
import { ContactMessage } from '@/lib/models';
import { sendEmail, baseEmailTemplate, isEmailConfigured } from '@/lib/email';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/contact — public contact form endpoint.
 * 1. Validates input.
 * 2. Stores the message in Postgres with a unique thread token.
 * 3. Emails the site owner a notification.
 * 4. Emails the sender an auto-reply containing their private thread
 *    link (/message/<token>) for two-way communication.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const firstName = String(body.firstName || '').trim();
    const lastName = String(body.lastName || '').trim();
    const email = String(body.email || '')
      .trim()
      .toLowerCase();
    const message = String(body.message || '').trim();

    // Basic validation
    if (!firstName || !lastName) {
      return NextResponse.json({ error: 'First and last name are required.' }, { status: 400 });
    }
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ error: 'A valid email is required.' }, { status: 400 });
    }
    if (message.length < 10) {
      return NextResponse.json(
        { error: 'Please write a slightly longer message (min 10 characters).' },
        { status: 400 },
      );
    }

    const dataSource = await connectDB();
    const messageRepo = dataSource.getRepository(ContactMessage);

    // Generate an unguessable token so only the sender can view the thread
    const token = randomBytes(24).toString('hex');
    const doc = await messageRepo.save(messageRepo.create({ firstName, lastName, email, message, token }));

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
      // Notification to the site owner
      await sendEmail(
        ownerEmail,
        `New message from ${firstName} ${lastName}`,
        baseEmailTemplate(
          'New contact message',
          `<p><strong>From:</strong> ${esc(firstName)} ${esc(lastName)} &lt;${esc(email)}&gt;</p>
           <p><strong>Message:</strong></p><p style="white-space:pre-wrap">${esc(message)}</p>
           <p><a href="${siteUrl}/portal/messages" style="color:#f0523d;font-weight:600;">View in portal →</a></p>`,
        ),
      );

      // Auto-reply to the sender with their private thread link
      await sendEmail(
        email,
        'Message received — Victor Mithamo',
        baseEmailTemplate(
          `Thanks, ${firstName}!`,
          `<p>I've received your message and will get back to you within 24 hours.</p>
           <p>You can continue the conversation anytime via your private thread:</p>
           <p><a href="${threadUrl}" style="display:inline-block;background:#f0523d;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">View conversation thread</a></p>
           <p style="color:#797979;font-size:13px;">Keep this link private — it grants access to your thread.</p>`,
        ),
      );
    }

    return NextResponse.json({ ok: true, threadUrl, id: doc._id?.toString() });
  } catch (e) {
    console.error('Contact form error:', e);
    return NextResponse.json({ error: 'Failed to send message. Please try again.' }, { status: 500 });
  }
}
