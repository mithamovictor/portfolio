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
Object.defineProperty(exports, '__esModule', { value: true });
exports.PurchasesService = void 0;
const common_1 = require('@nestjs/common');
const crypto_1 = require('crypto');
const shared_1 = require('@portfolio/shared');
const db_service_1 = require('../db/db.service');
const messages_controller_1 = require('../messages/messages.controller');
let PurchasesService = class PurchasesService {
  db;
  constructor(db) {
    this.db = db;
  }
  async fulfillPurchase(reference) {
    const purchaseRepo = await this.db.getRepository(shared_1.Purchase);
    const projectRepo = await this.db.getRepository(shared_1.Project);
    const purchase = await purchaseRepo.findOne({ where: { paystackReference: reference } });
    if (!purchase) return false;
    if (purchase.status === 'paid') return true;
    const tx = await (0, shared_1.verifyTransaction)(reference);
    if (!tx || tx.status !== 'success') return false;
    const project = await projectRepo.findOne({ where: { _id: purchase.projectId } });
    if (!project || !project.codeKey) return false;
    const downloadCode = `VM-${(0, crypto_1.randomBytes)(4).toString('hex').toUpperCase()}`;
    const downloadToken = (0, crypto_1.randomBytes)(24).toString('hex');
    purchase.status = 'paid';
    purchase.downloadCode = downloadCode;
    purchase.downloadToken = downloadToken;
    purchase.downloadTokenUsed = false;
    await purchaseRepo.save(purchase);
    const downloadUrl = `${(0, shared_1.siteUrl)()}/api/download/${downloadToken}`;
    const esc = messages_controller_1.escapeHtml;
    if ((0, shared_1.isEmailConfigured)()) {
      await (0, shared_1.sendEmail)(
        purchase.email,
        `Your code is ready — ${purchase.projectTitle}`,
        (0, shared_1.baseEmailTemplate)(
          'Purchase confirmed',
          `<p>Thanks for your purchase!</p>
           <p><strong>${esc(purchase.projectTitle)}</strong> — code <code>${downloadCode}</code></p>
           <p><a href="${downloadUrl}" style="display:inline-block;background:#f0523d;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600;">Download the code (zip)</a></p>
           <p style="color:#797979;font-size:13px;">This link works <strong>once only</strong>. If you need it again, use your code <strong>${downloadCode}</strong> to request a new link.</p>`,
        ),
      );
    }
    return true;
  }
  async fulfillCartOrder(reference) {
    const orderRepo = await this.db.getRepository(shared_1.CartOrder);
    const purchaseRepo = await this.db.getRepository(shared_1.Purchase);
    const order = await orderRepo.findOne({ where: { paystackReference: reference } });
    if (!order) return false;
    if (order.status === 'paid') return true;
    const tx = await (0, shared_1.verifyTransaction)(reference);
    if (!tx || tx.status !== 'success') return false;
    const esc = messages_controller_1.escapeHtml;
    const fulfilled = [];
    for (const [i, item] of order.items.entries()) {
      const downloadCode = `VM-${(0, crypto_1.randomBytes)(4).toString('hex').toUpperCase()}`;
      const downloadToken = (0, crypto_1.randomBytes)(24).toString('hex');
      await purchaseRepo.save(
        purchaseRepo.create({
          projectId: item.projectId,
          projectTitle: item.projectTitle,
          email: order.email,
          amount: item.amount,
          currency: order.currency || 'USD',
          paystackReference: `${reference}-${i}`,
          status: 'paid',
          downloadCode,
          downloadToken,
          downloadTokenUsed: false,
        }),
      );
      fulfilled.push({
        title: item.projectTitle,
        code: downloadCode,
        url: `${(0, shared_1.siteUrl)()}/api/download/${downloadToken}`,
      });
    }
    order.status = 'paid';
    await orderRepo.save(order);
    if ((0, shared_1.isEmailConfigured)() && fulfilled.length > 0) {
      const rows = fulfilled
        .map(
          (f) => `<p style="margin:14px 0;"><strong>${esc(f.title)}</strong><br/>
             Code: <code>${f.code}</code><br/>
             <a href="${f.url}" style="display:inline-block;margin-top:6px;background:#f0523d;color:#fff;padding:10px 22px;border-radius:8px;text-decoration:none;font-weight:600;">Download (one-time link)</a></p>`,
        )
        .join('');
      await (0, shared_1.sendEmail)(
        order.email,
        `Your ${fulfilled.length} code${fulfilled.length > 1 ? 's are' : ' is'} ready`,
        (0, shared_1.baseEmailTemplate)(
          'Purchase confirmed',
          `<p>Thanks for your purchase!</p>${rows}
           <p style="color:#797979;font-size:13px;">Each link works <strong>once only</strong>. Use the purchase codes above to request a new link anytime.</p>`,
        ),
      );
    }
    return true;
  }
  async fulfill(reference) {
    return reference.startsWith('vm-cart-') ? this.fulfillCartOrder(reference) : this.fulfillPurchase(reference);
  }
};
exports.PurchasesService = PurchasesService;
exports.PurchasesService = PurchasesService = __decorate(
  [(0, common_1.Injectable)(), __metadata('design:paramtypes', [db_service_1.DbService])],
  PurchasesService,
);
//# sourceMappingURL=purchases.service.js.map
