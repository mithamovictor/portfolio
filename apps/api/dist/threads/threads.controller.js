'use strict';
var __decorate =
  (this && this.__decorate) ||
  function (decorators, target, key, desc) {
    var c = arguments.length,
      r = c < 3 ? target : desc === null ? (desc = Object.getOwnPropertyDescriptor(target, key)) : desc,
      d;
    if (typeof Reflect === 'object' && typeof Reflect.decorate === 'function')
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if ((d = decorators[i])) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return (c > 3 && r && Object.defineProperty(target, key, r), r);
  };
var __metadata =
  (this && this.__metadata) ||
  function (k, v) {
    if (typeof Reflect === 'object' && typeof Reflect.metadata === 'function') return Reflect.metadata(k, v);
  };
var __param =
  (this && this.__param) ||
  function (paramIndex, decorator) {
    return function (target, key) {
      decorator(target, key, paramIndex);
    };
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.ThreadsController = void 0;
const common_1 = require('@nestjs/common');
const shared_1 = require('@portfolio/shared');
const db_service_1 = require('../db/db.service');
const messages_controller_1 = require('../messages/messages.controller');
let ThreadsController = class ThreadsController {
  db;
  constructor(db) {
    this.db = db;
  }
  async get(token) {
    try {
      if (!/^[a-f0-9]{48}$/.test(token)) {
        throw new common_1.HttpException({ error: 'Invalid thread.' }, common_1.HttpStatus.NOT_FOUND);
      }
      const repo = await this.db.getRepository(shared_1.ContactMessage);
      const msg = await repo.findOne({ where: { token } });
      if (!msg) throw new common_1.HttpException({ error: 'Thread not found.' }, common_1.HttpStatus.NOT_FOUND);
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
      if (e instanceof common_1.HttpException) throw e;
      console.error('Thread GET error:', e);
      throw new common_1.HttpException({ error: 'Failed to load thread.' }, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  async reply(token, body, req) {
    try {
      if (!/^[a-f0-9]{48}$/.test(token)) {
        throw new common_1.HttpException({ error: 'Invalid thread.' }, common_1.HttpStatus.NOT_FOUND);
      }
      const repo = await this.db.getRepository(shared_1.ContactMessage);
      const msg = await repo.findOne({ where: { token } });
      if (!msg) throw new common_1.HttpException({ error: 'Thread not found.' }, common_1.HttpStatus.NOT_FOUND);
      const reply = String(body?.body || '').trim();
      if (!reply)
        throw new common_1.HttpException({ error: 'Reply body is required.' }, common_1.HttpStatus.BAD_REQUEST);
      const session = await (0, shared_1.verifyToken)(req.cookies?.[shared_1.AUTH_COOKIE]);
      const from = session ? 'admin' : 'client';
      msg.replies.push({ from, body: reply, createdAt: new Date() });
      await repo.save(msg);
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
      const threadUrl = `${siteUrl}/message/${token}`;
      const ownerEmail = process.env.PORTFOLIO_OWNER_EMAIL || process.env.BREVO_FROM_EMAIL || 'hello@mithamo.cc';
      const esc = messages_controller_1.escapeHtml;
      if ((0, shared_1.isEmailConfigured)()) {
        if (from === 'client') {
          await (0, shared_1.sendEmail)(
            ownerEmail,
            `Reply from ${msg.firstName} ${msg.lastName}`,
            (0, shared_1.baseEmailTemplate)(
              'New reply on contact thread',
              `<p><strong>${esc(msg.firstName)} ${esc(msg.lastName)}</strong> replied:</p>
               <p style="white-space:pre-wrap;background:#f6f6f6;padding:16px;border-radius:8px;">${esc(reply)}</p>
               <p><a href="${siteUrl}/portal/messages" style="color:#f0523d;font-weight:600;">View in portal →</a></p>`,
            ),
          );
        } else {
          await (0, shared_1.sendEmail)(
            msg.email,
            'New reply — Victor Mithamo',
            (0, shared_1.baseEmailTemplate)(
              'You have a new reply',
              `<p>Hi ${esc(msg.firstName)},</p>
               <p><strong>Victor replied:</strong></p>
               <p style="white-space:pre-wrap;background:#f6f6f6;padding:16px;border-radius:8px;">${esc(reply)}</p>
               <p><a href="${threadUrl}" style="display:inline-block;background:#f0523d;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">View full conversation</a></p>`,
            ),
          );
        }
      }
      return { ok: true, from };
    } catch (e) {
      if (e instanceof common_1.HttpException) throw e;
      console.error('Thread reply error:', e);
      throw new common_1.HttpException({ error: 'Failed to send reply.' }, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
};
exports.ThreadsController = ThreadsController;
__decorate(
  [
    (0, common_1.Get)(':token'),
    __param(0, (0, common_1.Param)('token')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  ThreadsController.prototype,
  'get',
  null,
);
__decorate(
  [
    (0, common_1.Post)(':token/reply'),
    __param(0, (0, common_1.Param)('token')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object, Object]),
    __metadata('design:returntype', Promise),
  ],
  ThreadsController.prototype,
  'reply',
  null,
);
exports.ThreadsController = ThreadsController = __decorate(
  [(0, common_1.Controller)('threads'), __metadata('design:paramtypes', [db_service_1.DbService])],
  ThreadsController,
);
//# sourceMappingURL=threads.controller.js.map
