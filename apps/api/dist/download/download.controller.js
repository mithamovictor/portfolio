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
exports.DownloadController = void 0;
const common_1 = require('@nestjs/common');
const shared_1 = require('@portfolio/shared');
const db_service_1 = require('../db/db.service');
let DownloadController = class DownloadController {
  db;
  constructor(db) {
    this.db = db;
  }
  async byToken(token, res) {
    try {
      if (!(0, shared_1.isRustFSConfigured)()) {
        throw new common_1.HttpException(
          { error: 'Download storage is not configured.' },
          common_1.HttpStatus.SERVICE_UNAVAILABLE,
        );
      }
      if (!/^[a-f0-9]{48}$/.test(token)) {
        throw new common_1.HttpException({ error: 'Invalid download link.' }, common_1.HttpStatus.NOT_FOUND);
      }
      const purchaseRepo = await this.db.getRepository(shared_1.Purchase);
      const projectRepo = await this.db.getRepository(shared_1.Project);
      const purchase = await purchaseRepo.findOne({ where: { downloadToken: token } });
      if (!purchase) {
        throw new common_1.HttpException({ error: 'Download link not found.' }, common_1.HttpStatus.NOT_FOUND);
      }
      if (purchase.status !== 'paid') {
        throw new common_1.HttpException({ error: 'Payment not completed.' }, common_1.HttpStatus.PAYMENT_REQUIRED);
      }
      if (purchase.downloadTokenUsed) {
        throw new common_1.HttpException(
          { error: 'This link has already been used. Use your purchase code to request a new link.' },
          common_1.HttpStatus.GONE,
        );
      }
      const project = await projectRepo.findOne({ where: { _id: purchase.projectId } });
      if (!project?.codeKey) {
        throw new common_1.HttpException({ error: 'Code archive missing.' }, common_1.HttpStatus.NOT_FOUND);
      }
      purchase.downloadTokenUsed = true;
      purchase.downloadTokenUsedAt = new Date();
      await purchaseRepo.save(purchase);
      const url = await (0, shared_1.presignGet)(project.codeKey, 300);
      return res.redirect(302, url);
    } catch (e) {
      if (e instanceof common_1.HttpException) throw e;
      console.error('Download error:', e);
      throw new common_1.HttpException({ error: 'Download failed.' }, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  async free(id, res) {
    try {
      if (!(0, shared_1.isRustFSConfigured)()) {
        throw new common_1.HttpException(
          { error: 'Download storage is not configured.' },
          common_1.HttpStatus.SERVICE_UNAVAILABLE,
        );
      }
      if (!(0, shared_1.isUuid)(id)) {
        throw new common_1.HttpException(
          { error: 'No free download available for this project.' },
          common_1.HttpStatus.NOT_FOUND,
        );
      }
      const projectRepo = await this.db.getRepository(shared_1.Project);
      const project = await projectRepo.findOne({ where: { _id: id } });
      if (!project || !project.downloadable || !project.codeKey) {
        throw new common_1.HttpException(
          { error: 'No free download available for this project.' },
          common_1.HttpStatus.NOT_FOUND,
        );
      }
      if (project.price && project.price > 0) {
        throw new common_1.HttpException(
          { error: 'This code requires purchase.', purchase: true },
          common_1.HttpStatus.PAYMENT_REQUIRED,
        );
      }
      const url = await (0, shared_1.presignGet)(project.codeKey, 300);
      return res.redirect(302, url);
    } catch (e) {
      if (e instanceof common_1.HttpException) throw e;
      console.error('Free download error:', e);
      throw new common_1.HttpException({ error: 'Download failed.' }, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
};
exports.DownloadController = DownloadController;
__decorate(
  [
    (0, common_1.Get)(':token'),
    __param(0, (0, common_1.Param)('token')),
    __param(1, (0, common_1.Res)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object]),
    __metadata('design:returntype', Promise),
  ],
  DownloadController.prototype,
  'byToken',
  null,
);
__decorate(
  [
    (0, common_1.Get)('free/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Res)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object]),
    __metadata('design:returntype', Promise),
  ],
  DownloadController.prototype,
  'free',
  null,
);
exports.DownloadController = DownloadController = __decorate(
  [(0, common_1.Controller)('download'), __metadata('design:paramtypes', [db_service_1.DbService])],
  DownloadController,
);
//# sourceMappingURL=download.controller.js.map
