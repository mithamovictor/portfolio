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
Object.defineProperty(exports, '__esModule', { value: true });
exports.BootService = void 0;
const common_1 = require('@nestjs/common');
const shared_1 = require('@portfolio/shared');
let BootService = class BootService {
  async onModuleInit() {
    try {
      const dataSource = await (0, shared_1.connectDB)();
      await (0, shared_1.seedIfEmpty)(dataSource);
      console.log('[db] Postgres connected and seeded');
    } catch (e) {
      console.error('[db] boot seed failed:', e);
    }
    try {
      await (0, shared_1.ensureBucket)();
      console.log('[storage] RustFS bucket ready');
    } catch (e) {
      console.error('[storage] bucket bootstrap failed:', e);
    }
    (0, shared_1.initBlogSyncScheduler)();
  }
};
exports.BootService = BootService;
exports.BootService = BootService = __decorate([(0, common_1.Injectable)()], BootService);
//# sourceMappingURL=boot.service.js.map
