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
exports.ContentController = void 0;
const common_1 = require('@nestjs/common');
const shared_1 = require('@portfolio/shared');
const db_service_1 = require('../db/db.service');
const auth_guard_1 = require('../auth/auth.guard');
let ContentController = class ContentController {
  db;
  constructor(db) {
    this.db = db;
  }
  async get() {
    try {
      const repo = await this.db.getRepository(shared_1.SiteContent);
      const content = await repo.findOne({ where: { key: 'main' } });
      return { content };
    } catch (e) {
      console.error('Content GET error:', e);
      throw new common_1.HttpException({ error: 'Failed to load content.' }, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  async put(body) {
    try {
      const repo = await this.db.getRepository(shared_1.SiteContent);
      const allowed = {};
      for (const key of [
        'heroTitle',
        'heroSubtitle',
        'about',
        'email',
        'phone',
        'github',
        'linkedin',
        'twitter',
        'calendlyUrl',
        'stats',
        'services',
      ]) {
        if (body[key] !== undefined) allowed[key] = body[key];
      }
      const existing = await repo.findOne({ where: { key: 'main' } });
      const doc = existing
        ? await repo.save(repo.merge(existing, allowed))
        : await repo.save(repo.create({ key: 'main', ...allowed }));
      return { ok: true, content: doc };
    } catch (e) {
      console.error('Content PUT error:', e);
      throw new common_1.HttpException(
        { error: 'Failed to update content.' },
        common_1.HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
};
exports.ContentController = ContentController;
__decorate(
  [
    (0, common_1.Get)(),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', []),
    __metadata('design:returntype', Promise),
  ],
  ContentController.prototype,
  'get',
  null,
);
__decorate(
  [
    (0, common_1.Put)(),
    (0, common_1.UseGuards)(auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', Promise),
  ],
  ContentController.prototype,
  'put',
  null,
);
exports.ContentController = ContentController = __decorate(
  [(0, common_1.Controller)('content'), __metadata('design:paramtypes', [db_service_1.DbService])],
  ContentController,
);
//# sourceMappingURL=content.controller.js.map
