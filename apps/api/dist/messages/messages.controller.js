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
exports.MessagesController = void 0;
exports.escapeHtml = escapeHtml;
const common_1 = require('@nestjs/common');
const shared_1 = require('@portfolio/shared');
const db_service_1 = require('../db/db.service');
const auth_guard_1 = require('../auth/auth.guard');
let MessagesController = class MessagesController {
  db;
  constructor(db) {
    this.db = db;
  }
  async list() {
    try {
      const repo = await this.db.getRepository(shared_1.ContactMessage);
      const messages = await repo.find({ order: { createdAt: 'DESC' }, take: 200 });
      return { messages };
    } catch (e) {
      console.error('Messages GET error:', e);
      throw new common_1.HttpException(
        { error: 'Failed to load messages.' },
        common_1.HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  async reply(id, body) {
    try {
      if (!(0, shared_1.isUuid)(id))
        throw new common_1.HttpException({ error: 'Message not found.' }, common_1.HttpStatus.NOT_FOUND);
      const reply = String(body?.body || '').trim();
      if (!reply)
        throw new common_1.HttpException({ error: 'Reply body is required.' }, common_1.HttpStatus.BAD_REQUEST);
      const repo = await this.db.getRepository(shared_1.ContactMessage);
      const msg = await repo.findOne({ where: { _id: id } });
      if (!msg) throw new common_1.HttpException({ error: 'Message not found.' }, common_1.HttpStatus.NOT_FOUND);
      msg.replies.push({ from: 'admin', body: reply, createdAt: new Date() });
      msg.read = true;
      await repo.save(msg);
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
      const threadUrl = `${siteUrl}/message/${msg.token}`;
      const esc = escapeHtml;
      if ((0, shared_1.isEmailConfigured)()) {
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
      return { ok: true };
    } catch (e) {
      if (e instanceof common_1.HttpException) throw e;
      console.error('Reply error:', e);
      throw new common_1.HttpException({ error: 'Failed to send reply.' }, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
};
exports.MessagesController = MessagesController;
__decorate(
  [
    (0, common_1.Get)(),
    (0, common_1.UseGuards)(auth_guard_1.JwtAuthGuard),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', []),
    __metadata('design:returntype', Promise),
  ],
  MessagesController.prototype,
  'list',
  null,
);
__decorate(
  [
    (0, common_1.Post)(':id/reply'),
    (0, common_1.UseGuards)(auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object]),
    __metadata('design:returntype', Promise),
  ],
  MessagesController.prototype,
  'reply',
  null,
);
exports.MessagesController = MessagesController = __decorate(
  [(0, common_1.Controller)('messages'), __metadata('design:paramtypes', [db_service_1.DbService])],
  MessagesController,
);
function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
//# sourceMappingURL=messages.controller.js.map
