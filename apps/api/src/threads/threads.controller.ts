import { Body, Controller, Get, HttpException, HttpStatus, Param, Post, Req } from '@nestjs/common';
import { Request } from 'express';
import {
  AUTH_COOKIE,
  ContactMessage,
  Session,
  sendEmail,
  baseEmailTemplate,
  isEmailConfigured,
  verifyToken,
} from '@portfolio/shared';
import { DbService } from '../db/db.service';
import { escapeHtml } from '../messages/messages.controller';

/**
 * GET /api/threads/:token — public. Returns a contact thread by its
 * unguessable token. No auth needed because the token itself is the
 * capability (128-bit random, only shared with the sender).
 */
@Controller('threads')
export class ThreadsController {
  constructor(private readonly db: DbService) {}

  @Get(':token')
  async get(@Param('token') token: string) {
    try {
      if (!/^[a-f0-9]{48}$/.test(token)) {
        throw new HttpException({ error: 'Invalid thread.' }, HttpStatus.NOT_FOUND);
      }
      const repo = await this.db.getRepository(ContactMessage);
      const msg = await repo.findOne({ where: { token } });
      if (!msg) throw new HttpException({ error: 'Thread not found.' }, HttpStatus.NOT_FOUND);

      // Never leak the token back or internal fields beyond what's needed
      return {
        thread: {
          firstName: msg.firstName,
          email: msg.email,
          message: msg.message,
          replies: msg.replies,
          createdAt: msg.createdAt,
        },
      };
    } catch (e) {
      if (e instanceof HttpException) throw e;
      console.error('Thread GET error:', e);
      throw new HttpException({ error: 'Failed to load thread.' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * POST /api/threads/:token/reply — two-way messaging.
   * - If the caller is the admin (JWT cookie), the reply is from 'admin'.
   * - Otherwise it's a client reply on their own thread.
   * Either way the other party gets an email notification.
   */
  @Post(':token/reply')
  async reply(@Param('token') token: string, @Body() body: { body?: string }, @Req() req: Request) {
    try {
      if (!/^[a-f0-9]{48}$/.test(token)) {
        throw new HttpException({ error: 'Invalid thread.' }, HttpStatus.NOT_FOUND);
      }
      const repo = await this.db.getRepository(ContactMessage);
      const msg = await repo.findOne({ where: { token } });
      if (!msg) throw new HttpException({ error: 'Thread not found.' }, HttpStatus.NOT_FOUND);

      const reply = String(body?.body || '').trim();
      if (!reply) throw new HttpException({ error: 'Reply body is required.' }, HttpStatus.BAD_REQUEST);

      // Admin replies via portal take precedence; everyone else is the client
      const session: Session | null = await verifyToken(req.cookies?.[AUTH_COOKIE] as string);
      const from = session ? 'admin' : 'client';

      msg.replies.push({ from, body: reply, createdAt: new Date() });
      await repo.save(msg);

      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
      const threadUrl = `${siteUrl}/message/${token}`;
      const ownerEmail = process.env.PORTFOLIO_OWNER_EMAIL || process.env.BREVO_FROM_EMAIL || 'hello@mithamo.cc';
      const esc = escapeHtml;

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
               <p><a href="${siteUrl}/portal/messages" style="color:#a05a2c;font-weight:600;">View in portal →</a></p>`,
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
               <p><a href="${threadUrl}" style="display:inline-block;background:#a05a2c;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">View full conversation</a></p>`,
            ),
          );
        }
      }

      return { ok: true, from };
    } catch (e) {
      if (e instanceof HttpException) throw e;
      console.error('Thread reply error:', e);
      throw new HttpException({ error: 'Failed to send reply.' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
