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
exports.AuthService = void 0;
const common_1 = require('@nestjs/common');
const shared_1 = require('@portfolio/shared');
const db_service_1 = require('../db/db.service');
let AuthService = class AuthService {
  db;
  constructor(db) {
    this.db = db;
  }
  cookieName() {
    return shared_1.AUTH_COOKIE;
  }
  async login(email, password) {
    const userRepo = await this.db.getRepository(shared_1.User);
    const user = await userRepo.findOne({ where: { email: email.toLowerCase().trim() } });
    if (!user || !(await (0, shared_1.verifyPassword)(password, user.passwordHash))) return null;
    const token = await (0, shared_1.createToken)(user._id.toString(), user.email);
    return { token, name: user.name };
  }
  async session(token) {
    if (!token) return null;
    return (0, shared_1.verifyToken)(token);
  }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate(
  [(0, common_1.Injectable)(), __metadata('design:paramtypes', [db_service_1.DbService])],
  AuthService,
);
//# sourceMappingURL=auth.service.js.map
