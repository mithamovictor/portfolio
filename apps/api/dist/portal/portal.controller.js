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
exports.PortalController = void 0;
const common_1 = require('@nestjs/common');
const shared_1 = require('@portfolio/shared');
const db_service_1 = require('../db/db.service');
const auth_guard_1 = require('../auth/auth.guard');
let PortalController = class PortalController {
  db;
  constructor(db) {
    this.db = db;
  }
  async overview() {
    const projectRepo = await this.db.getRepository(shared_1.Project);
    const messageRepo = await this.db.getRepository(shared_1.ContactMessage);
    const purchaseRepo = await this.db.getRepository(shared_1.Purchase);
    const [projects, messages, unread, purchases, revenueRow] = await Promise.all([
      projectRepo.count(),
      messageRepo.count(),
      messageRepo.count({ where: { read: false } }),
      purchaseRepo.count({ where: { status: 'paid' } }),
      purchaseRepo
        .createQueryBuilder('purchase')
        .select('COALESCE(SUM(purchase.amount), 0)', 'total')
        .where('purchase.status = :status', { status: 'paid' })
        .getRawOne(),
    ]);
    return {
      projects,
      messages,
      unread,
      purchases,
      revenue: Number(revenueRow?.total ?? 0),
    };
  }
};
exports.PortalController = PortalController;
__decorate(
  [
    (0, common_1.Get)('overview'),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', []),
    __metadata('design:returntype', Promise),
  ],
  PortalController.prototype,
  'overview',
  null,
);
exports.PortalController = PortalController = __decorate(
  [
    (0, common_1.Controller)('portal'),
    (0, common_1.UseGuards)(auth_guard_1.JwtAuthGuard),
    __metadata('design:paramtypes', [db_service_1.DbService]),
  ],
  PortalController,
);
//# sourceMappingURL=portal.controller.js.map
