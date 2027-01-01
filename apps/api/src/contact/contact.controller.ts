import { Body, Controller, HttpException, HttpStatus, Post } from '@nestjs/common';
import { randomBytes } from 'crypto';
import { ContactMessage, sendEmail, baseEmailTemplate, isEmailConfigured } from '@portfolio/shared';
import { DbService } from '../db/db.service';
import { escapeHtml } from '../messages/messages.controller';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/contact — public contact form endpoint.
 * 1. Validates input.
 * 2. Stores the message in Postgres with a unique thread token.
 * 3. Emails the site owner a notification.
 * 4. Emails the sender an auto-reply containing their private thread
 *    link (/message/<token>) for two-way communication.
 */
@Controller('contact')
export class ContactController {
  constructor(private readonly db: DbService) {}

  @Post()
  async submit(@Body() body: Record<string, unknown>) {
    try {
      const firstName = String(body.firstName || '').trim();
      const lastName = String(body.lastName || '').trim();
      const email = String(body.email || '')
        .trim()
        .toLowerCase();
      const message = String(body.message || '').trim();

      if (!firstName || !lastName) {
        throw new HttpException({ error: 'First and last name are required.' }, HttpStatus.BAD_REQUEST);
      }
      if (!EMAIL_RE.test(email)) {
        throw new HttpException({ error: 'A valid email is required.' }, HttpStatus.BAD_REQUEST);
      }
      if (message.length < 10) {
        throw new HttpException(
          { error: 'Please write a slightly longer message (min 10 characters).' },
          HttpStatus.BAD_REQUEST,
        );
      }

      const repo = await this.db.getRepository(ContactMessage);

      // Generate an unguessable token so only the sender can view the thread
      const token = randomBytes(24).toString('hex');
      const doc = await repo.save(repo.create({ firstName, lastName, email, message, token }));

      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
      const threadUrl = `${siteUrl}/message/${token}`;
      const ownerEmail = process.env.PORTFOLIO_OWNER_EMAIL || process.env.BREVO_FROM_EMAIL || 'hello@mithamo.cc';
      const esc = escapeHtml;

      if (isEmailConfigured()) {
        // Notification to the site owner
        await sendEmail(
          ownerEmail,
          `New message from ${firstName} ${lastName}`,
          baseEmailTemplate(
            'New contact message',
            `<p><strong>From:</strong> ${esc(firstName)} ${esc(lastName)} &lt;${esc(email)}&gt;</p>
             <p><strong>Message:</strong></p><p style="white-space:pre-wrap">${esc(message)}</p>
             <p><a href="${siteUrl}/portal/messages" style="color:#a05a2c;font-weight:600;">View in portal →</a></p>`,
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
             <p><a href="${threadUrl}" style="display:inline-block;background:#a05a2c;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">View conversation thread</a></p>
             <p style="color:#797979;font-size:13px;">Keep this link private — it grants access to your thread.</p>`,
          ),
        );
      }

      return { ok: true, threadUrl, id: doc._id?.toString() };
    } catch (e) {
      if (e instanceof HttpException) throw e;
      console.error('Contact form error:', e);
      throw new HttpException({ error: 'Failed to send message. Please try again.' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
