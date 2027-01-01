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
exports.ContactController = void 0;
const common_1 = require('@nestjs/common');
const crypto_1 = require('crypto');
const shared_1 = require('@portfolio/shared');
const db_service_1 = require('../db/db.service');
const messages_controller_1 = require('../messages/messages.controller');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
let ContactController = class ContactController {
  db;
  constructor(db) {
    this.db = db;
  }
  async submit(body) {
    try {
      const firstName = String(body.firstName || '').trim();
      const lastName = String(body.lastName || '').trim();
      const email = String(body.email || '')
        .trim()
        .toLowerCase();
      const message = String(body.message || '').trim();
      if (!firstName || !lastName) {
        throw new common_1.HttpException(
          { error: 'First and last name are required.' },
          common_1.HttpStatus.BAD_REQUEST,
        );
      }
      if (!EMAIL_RE.test(email)) {
        throw new common_1.HttpException({ error: 'A valid email is required.' }, common_1.HttpStatus.BAD_REQUEST);
      }
      if (message.length < 10) {
        throw new common_1.HttpException(
          { error: 'Please write a slightly longer message (min 10 characters).' },
          common_1.HttpStatus.BAD_REQUEST,
        );
      }
      const repo = await this.db.getRepository(shared_1.ContactMessage);
      const token = (0, crypto_1.randomBytes)(24).toString('hex');
      const doc = await repo.save(repo.create({ firstName, lastName, email, message, token }));
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
      const threadUrl = `${siteUrl}/message/${token}`;
      const ownerEmail = process.env.PORTFOLIO_OWNER_EMAIL || process.env.BREVO_FROM_EMAIL || 'hello@mithamo.cc';
      const esc = messages_controller_1.escapeHtml;
      if ((0, shared_1.isEmailConfigured)()) {
        await (0, shared_1.sendEmail)(
          ownerEmail,
          `New message from ${firstName} ${lastName}`,
          (0, shared_1.baseEmailTemplate)(
            'New contact message',
            `<p><strong>From:</strong> ${esc(firstName)} ${esc(lastName)} &lt;${esc(email)}&gt;</p>
             <p><strong>Message:</strong></p><p style="white-space:pre-wrap">${esc(message)}</p>
             <p><a href="${siteUrl}/portal/messages" style="color:#f0523d;font-weight:600;">View in portal →</a></p>`,
          ),
        );
        await (0, shared_1.sendEmail)(
          email,
          'Message received — Victor Mithamo',
          (0, shared_1.baseEmailTemplate)(
            `Thanks, ${firstName}!`,
            `<p>I've received your message and will get back to you within 24 hours.</p>
             <p>You can continue the conversation anytime via your private thread:</p>
             <p><a href="${threadUrl}" style="display:inline-block;background:#f0523d;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">View conversation thread</a></p>
             <p style="color:#797979;font-size:13px;">Keep this link private — it grants access to your thread.</p>`,
          ),
        );
      }
      return { ok: true, threadUrl, id: doc._id?.toString() };
    } catch (e) {
      if (e instanceof common_1.HttpException) throw e;
      console.error('Contact form error:', e);
      throw new common_1.HttpException(
        { error: 'Failed to send message. Please try again.' },
        common_1.HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
};
exports.ContactController = ContactController;
__decorate(
  [
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', Promise),
  ],
  ContactController.prototype,
  'submit',
  null,
);
exports.ContactController = ContactController = __decorate(
  [(0, common_1.Controller)('contact'), __metadata('design:paramtypes', [db_service_1.DbService])],
  ContactController,
);
//# sourceMappingURL=contact.controller.js.map
