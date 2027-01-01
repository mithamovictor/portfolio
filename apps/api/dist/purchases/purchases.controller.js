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
exports.PurchasesController = void 0;
const common_1 = require('@nestjs/common');
const crypto_1 = require('crypto');
const typeorm_1 = require('typeorm');
const shared_1 = require('@portfolio/shared');
const db_service_1 = require('../db/db.service');
const purchases_service_1 = require('./purchases.service');
const messages_controller_1 = require('../messages/messages.controller');
const auth_guard_1 = require('../auth/auth.guard');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
let PurchasesController = class PurchasesController {
  db;
  purchases;
  constructor(db, purchases) {
    this.db = db;
    this.purchases = purchases;
  }
  async list(page) {
    try {
      const repo = await this.db.getRepository(shared_1.Purchase);
      const p = Math.max(1, Number(page) || 1);
      const [purchases, total] = await Promise.all([
        repo.find({ order: { createdAt: 'DESC' }, skip: (p - 1) * 10, take: 10 }),
        repo.count(),
      ]);
      return { purchases, page: p, totalPages: Math.max(1, Math.ceil(total / 10)), total };
    } catch (e) {
      console.error('Purchases list error:', e);
      throw new common_1.HttpException(
        { error: 'Failed to load purchases.' },
        common_1.HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  async init(body) {
    try {
      if (!(0, shared_1.isPaystackConfigured)()) {
        throw new common_1.HttpException(
          { error: 'Payments are not configured yet.' },
          common_1.HttpStatus.SERVICE_UNAVAILABLE,
        );
      }
      const projectId = body?.projectId;
      const cleanEmail = String(body?.email || '')
        .trim()
        .toLowerCase();
      if (!projectId)
        throw new common_1.HttpException({ error: 'projectId is required.' }, common_1.HttpStatus.BAD_REQUEST);
      if (!EMAIL_RE.test(cleanEmail)) {
        throw new common_1.HttpException(
          { error: 'A valid email is required to receive your download link.' },
          common_1.HttpStatus.BAD_REQUEST,
        );
      }
      if (!(0, shared_1.isUuid)(String(projectId))) {
        throw new common_1.HttpException({ error: 'Project not found.' }, common_1.HttpStatus.NOT_FOUND);
      }
      const projectRepo = await this.db.getRepository(shared_1.Project);
      const project = await projectRepo.findOne({ where: { _id: String(projectId) } });
      if (!project) throw new common_1.HttpException({ error: 'Project not found.' }, common_1.HttpStatus.NOT_FOUND);
      if (!project.downloadable || !project.codeKey) {
        throw new common_1.HttpException(
          { error: 'This project has no downloadable code.' },
          common_1.HttpStatus.BAD_REQUEST,
        );
      }
      if (!project.price || project.price <= 0) {
        throw new common_1.HttpException(
          { error: 'This code is free — use the free download instead.' },
          common_1.HttpStatus.BAD_REQUEST,
        );
      }
      const reference = `vm-${project._id.toString().slice(-6)}-${(0, crypto_1.randomBytes)(8).toString('hex')}`;
      const purchaseRepo = await this.db.getRepository(shared_1.Purchase);
      await purchaseRepo.save(
        purchaseRepo.create({
          projectId: project._id,
          projectTitle: project.title,
          email: cleanEmail,
          amount: project.price,
          currency: 'USD',
          paystackReference: reference,
          status: 'pending',
        }),
      );
      const callbackUrl = `${(0, shared_1.siteUrl)()}/download?reference=${reference}`;
      const { authorizationUrl } = await (0, shared_1.initializeTransaction)({
        email: cleanEmail,
        amountUsd: project.price,
        reference,
        callbackUrl,
        metadata: { projectId: project._id.toString(), projectTitle: project.title },
      });
      return { ok: true, authorizationUrl };
    } catch (e) {
      if (e instanceof common_1.HttpException) throw e;
      console.error('Purchase init error:', e);
      throw new common_1.HttpException(
        { error: 'Could not start payment. Please try again.' },
        common_1.HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  async initCart(body) {
    try {
      if (!(0, shared_1.isPaystackConfigured)()) {
        throw new common_1.HttpException(
          { error: 'Payments are not configured yet.' },
          common_1.HttpStatus.SERVICE_UNAVAILABLE,
        );
      }
      const cleanEmail = String(body?.email || '')
        .trim()
        .toLowerCase();
      const projectIds = body?.projectIds;
      if (!Array.isArray(projectIds) || projectIds.length === 0) {
        throw new common_1.HttpException({ error: 'Your cart is empty.' }, common_1.HttpStatus.BAD_REQUEST);
      }
      if (!EMAIL_RE.test(cleanEmail)) {
        throw new common_1.HttpException(
          { error: 'A valid email is required to receive your download links.' },
          common_1.HttpStatus.BAD_REQUEST,
        );
      }
      const ids = [...new Set(projectIds.map(String))];
      if (ids.length === 0 || !ids.every(shared_1.isUuid)) {
        throw new common_1.HttpException({ error: 'Your cart is empty.' }, common_1.HttpStatus.BAD_REQUEST);
      }
      const projectRepo = await this.db.getRepository(shared_1.Project);
      const projects = await projectRepo.find({ where: { _id: (0, typeorm_1.In)(ids) } });
      if (projects.length !== ids.length) {
        throw new common_1.HttpException(
          { error: 'Some items in your cart no longer exist.' },
          common_1.HttpStatus.BAD_REQUEST,
        );
      }
      const invalid = projects.filter((p) => !p.downloadable || !p.codeKey || !p.price || p.price <= 0);
      if (invalid.length > 0) {
        throw new common_1.HttpException(
          { error: `Not purchasable: ${invalid.map((p) => p.title).join(', ')}` },
          common_1.HttpStatus.BAD_REQUEST,
        );
      }
      const items = projects.map((p) => ({
        projectId: p._id,
        projectTitle: p.title,
        amount: p.price,
      }));
      const total = items.reduce((sum, i) => sum + i.amount, 0);
      const reference = `vm-cart-${(0, crypto_1.randomBytes)(8).toString('hex')}`;
      const orderRepo = await this.db.getRepository(shared_1.CartOrder);
      await orderRepo.save(
        orderRepo.create({
          email: cleanEmail,
          items,
          total,
          currency: 'USD',
          paystackReference: reference,
          status: 'pending',
        }),
      );
      const callbackUrl = `${(0, shared_1.siteUrl)()}/download?reference=${reference}`;
      const { authorizationUrl } = await (0, shared_1.initializeTransaction)({
        email: cleanEmail,
        amountUsd: total,
        reference,
        callbackUrl,
        metadata: { cart: true, items: items.map((i) => i.projectTitle) },
      });
      return { ok: true, authorizationUrl };
    } catch (e) {
      if (e instanceof common_1.HttpException) throw e;
      console.error('Cart init error:', e);
      throw new common_1.HttpException(
        { error: 'Could not start checkout. Please try again.' },
        common_1.HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  async reissue(body) {
    try {
      const cleanCode = String(body?.code || '')
        .trim()
        .toUpperCase();
      const cleanEmail = String(body?.email || '')
        .trim()
        .toLowerCase();
      if (!cleanCode || !EMAIL_RE.test(cleanEmail)) {
        throw new common_1.HttpException(
          { error: 'Purchase code and valid email are required.' },
          common_1.HttpStatus.BAD_REQUEST,
        );
      }
      const purchaseRepo = await this.db.getRepository(shared_1.Purchase);
      const purchase = await purchaseRepo.findOne({
        where: { downloadCode: cleanCode, email: cleanEmail, status: 'paid' },
      });
      if (!purchase) {
        throw new common_1.HttpException({ error: 'No matching purchase found.' }, common_1.HttpStatus.NOT_FOUND);
      }
      purchase.downloadToken = (0, crypto_1.randomBytes)(24).toString('hex');
      purchase.downloadTokenUsed = false;
      purchase.downloadTokenUsedAt = null;
      await purchaseRepo.save(purchase);
      const downloadUrl = `${(0, shared_1.siteUrl)()}/api/download/${purchase.downloadToken}`;
      const esc = messages_controller_1.escapeHtml;
      if ((0, shared_1.isEmailConfigured)()) {
        await (0, shared_1.sendEmail)(
          purchase.email,
          `New download link — ${purchase.projectTitle}`,
          (0, shared_1.baseEmailTemplate)(
            'Your new download link',
            `<p>Here's a fresh one-time download link for <strong>${esc(purchase.projectTitle)}</strong>:</p>
             <p><a href="${downloadUrl}" style="display:inline-block;background:#f0523d;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600;">Download the code (zip)</a></p>
             <p style="color:#797979;font-size:13px;">This link works <strong>once only</strong>.</p>`,
          ),
        );
      }
      return { ok: true };
    } catch (e) {
      if (e instanceof common_1.HttpException) throw e;
      console.error('Reissue error:', e);
      throw new common_1.HttpException({ error: 'Could not reissue link.' }, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  async verify(reference) {
    try {
      if (!reference)
        throw new common_1.HttpException({ error: 'Missing reference.' }, common_1.HttpStatus.BAD_REQUEST);
      const ok = await this.purchases.fulfill(reference);
      const purchaseRepo = await this.db.getRepository(shared_1.Purchase);
      const orderRepo = await this.db.getRepository(shared_1.CartOrder);
      const purchase = await purchaseRepo.findOne({ where: { paystackReference: reference } });
      const cartOrder = await orderRepo.findOne({ where: { paystackReference: reference } });
      if (ok) {
        return {
          ok: true,
          status: 'paid',
          downloadCode: purchase?.downloadCode,
          items: cartOrder?.items.length,
        };
      }
      return { ok: false, status: purchase?.status || cartOrder?.status || 'pending' };
    } catch (e) {
      if (e instanceof common_1.HttpException) throw e;
      console.error('Purchase verify error:', e);
      throw new common_1.HttpException({ error: 'Verification failed.' }, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  async webhook(req, signature) {
    try {
      const secret = process.env.PAYSTACK_SECRET_KEY;
      if (!secret)
        throw new common_1.HttpException({ error: 'Not configured.' }, common_1.HttpStatus.SERVICE_UNAVAILABLE);
      const rawBody = req.rawBody;
      if (!rawBody) throw new common_1.HttpException({ error: 'Missing raw body.' }, common_1.HttpStatus.BAD_REQUEST);
      const expected = (0, crypto_1.createHmac)('sha512', secret).update(rawBody).digest('hex');
      const a = Buffer.from(signature || '');
      const b = Buffer.from(expected);
      if (a.length !== b.length || !(0, crypto_1.timingSafeEqual)(a, b)) {
        throw new common_1.HttpException({ error: 'Invalid signature.' }, common_1.HttpStatus.UNAUTHORIZED);
      }
      const event = JSON.parse(rawBody.toString('utf8'));
      if (event.event === 'charge.success' && event.data?.reference) {
        const ref = event.data.reference;
        await this.purchases.fulfill(ref);
      }
      return { ok: true };
    } catch (e) {
      if (e instanceof common_1.HttpException) throw e;
      console.error('Webhook error:', e);
      throw new common_1.HttpException({ error: 'Webhook failed.' }, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
};
exports.PurchasesController = PurchasesController;
__decorate(
  [
    (0, common_1.Get)(),
    (0, common_1.UseGuards)(auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Query)('page')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  PurchasesController.prototype,
  'list',
  null,
);
__decorate(
  [
    (0, common_1.Post)('init'),
    __param(0, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', Promise),
  ],
  PurchasesController.prototype,
  'init',
  null,
);
__decorate(
  [
    (0, common_1.Post)('init-cart'),
    __param(0, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', Promise),
  ],
  PurchasesController.prototype,
  'initCart',
  null,
);
__decorate(
  [
    (0, common_1.Post)('reissue'),
    __param(0, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', Promise),
  ],
  PurchasesController.prototype,
  'reissue',
  null,
);
__decorate(
  [
    (0, common_1.Get)('verify'),
    __param(0, (0, common_1.Query)('reference')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  PurchasesController.prototype,
  'verify',
  null,
);
__decorate(
  [
    (0, common_1.Post)('webhook'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Headers)('x-paystack-signature')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object, String]),
    __metadata('design:returntype', Promise),
  ],
  PurchasesController.prototype,
  'webhook',
  null,
);
exports.PurchasesController = PurchasesController = __decorate(
  [
    (0, common_1.Controller)('purchases'),
    __metadata('design:paramtypes', [db_service_1.DbService, purchases_service_1.PurchasesService]),
  ],
  PurchasesController,
);
//# sourceMappingURL=purchases.controller.js.map
