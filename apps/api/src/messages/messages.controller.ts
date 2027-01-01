import { Body, Controller, Get, HttpException, HttpStatus, Param, Post, UseGuards } from '@nestjs/common';
import { ContactMessage, isUuid, sendEmail, baseEmailTemplate, isEmailConfigured } from '@portfolio/shared';
import { DbService } from '../db/db.service';
import { JwtAuthGuard } from '../auth/auth.guard';

@Controller('messages')
export class MessagesController {
  constructor(private readonly db: DbService) {}

  /** GET /api/messages — admin only. Lists contact messages, newest first. */
  @Get()
  @UseGuards(JwtAuthGuard)
  async list() {
    try {
      const repo = await this.db.getRepository(ContactMessage);
      const messages = await repo.find({ order: { createdAt: 'DESC' }, take: 200 });
      return { messages };
    } catch (e) {
      console.error('Messages GET error:', e);
      throw new HttpException({ error: 'Failed to load messages.' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * POST /api/messages/:id/reply — admin only.
   * Appends an admin reply to the thread, marks the message read, and
   * emails the sender a notification with a link back to their thread.
   */
  @Post(':id/reply')
  @UseGuards(JwtAuthGuard)
  async reply(@Param('id') id: string, @Body() body: { body?: string }) {
    try {
      if (!isUuid(id)) throw new HttpException({ error: 'Message not found.' }, HttpStatus.NOT_FOUND);
      const reply = String(body?.body || '').trim();
      if (!reply) throw new HttpException({ error: 'Reply body is required.' }, HttpStatus.BAD_REQUEST);

      const repo = await this.db.getRepository(ContactMessage);
      const msg = await repo.findOne({ where: { _id: id } });
      if (!msg) throw new HttpException({ error: 'Message not found.' }, HttpStatus.NOT_FOUND);

      msg.replies.push({ from: 'admin', body: reply, createdAt: new Date() });
      msg.read = true;
      await repo.save(msg);

      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
      const threadUrl = `${siteUrl}/message/${msg.token}`;
      const esc = escapeHtml;

      if (isEmailConfigured()) {
        await sendEmail(
          msg.email,
          'New reply — Victor Mithamo',
          baseEmailTemplate(
            'You have a new reply',
            `<p>Hi ${esc(msg.firstName)},</p>
             <p><strong>Victor replied:</strong></p>
             <p style="white-space:pre-wrap;background:#f6f6f6;padding:16px;border-radius:8px;">${esc(reply)}</p>
             <p><a href="${threadUrl}" style="display:inline-block;background:#d4af37;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">View full conversation</a></p>`,
          ),
        );
      }

      return { ok: true };
    } catch (e) {
      if (e instanceof HttpException) throw e;
      console.error('Reply error:', e);
      throw new HttpException({ error: 'Failed to send reply.' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}

export function escapeHtml(s: string): string {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
