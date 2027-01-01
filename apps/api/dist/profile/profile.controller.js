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
exports.ProfileController = void 0;
const common_1 = require('@nestjs/common');
const shared_1 = require('@portfolio/shared');
const db_service_1 = require('../db/db.service');
const auth_guard_1 = require('../auth/auth.guard');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 60 * 60 * 24 * 7 * 1000,
};
let ProfileController = class ProfileController {
  db;
  constructor(db) {
    this.db = db;
  }
  async get(req) {
    const session = req.session;
    if (!(0, shared_1.isUuid)(session.sub))
      throw new common_1.HttpException({ error: 'User not found.' }, common_1.HttpStatus.NOT_FOUND);
    const userRepo = await this.db.getRepository(shared_1.User);
    const user = await userRepo.findOne({ where: { _id: session.sub } });
    if (!user) throw new common_1.HttpException({ error: 'User not found.' }, common_1.HttpStatus.NOT_FOUND);
    return { name: user.name, email: user.email };
  }
  async put(req, body, res) {
    try {
      const session = req.session;
      const { name, email, currentPassword, newPassword } = body;
      const userRepo = await this.db.getRepository(shared_1.User);
      if (!(0, shared_1.isUuid)(session.sub))
        throw new common_1.HttpException({ error: 'User not found.' }, common_1.HttpStatus.NOT_FOUND);
      const user = await userRepo.findOne({ where: { _id: session.sub } });
      if (!user) throw new common_1.HttpException({ error: 'User not found.' }, common_1.HttpStatus.NOT_FOUND);
      const wantsPasswordChange = Boolean(newPassword);
      if (wantsPasswordChange) {
        if (!currentPassword || !(await (0, shared_1.verifyPassword)(String(currentPassword), user.passwordHash))) {
          throw new common_1.HttpException({ error: 'Current password is incorrect.' }, common_1.HttpStatus.FORBIDDEN);
        }
        if (String(newPassword).length < 8) {
          throw new common_1.HttpException(
            { error: 'New password must be at least 8 characters.' },
            common_1.HttpStatus.BAD_REQUEST,
          );
        }
        user.passwordHash = await (0, shared_1.hashPassword)(String(newPassword));
      }
      if (name !== undefined) {
        const cleanName = String(name).trim();
        if (!cleanName)
          throw new common_1.HttpException({ error: 'Name cannot be empty.' }, common_1.HttpStatus.BAD_REQUEST);
        user.name = cleanName;
      }
      let emailChanged = false;
      if (email !== undefined) {
        const cleanEmail = String(email).trim().toLowerCase();
        if (!EMAIL_RE.test(cleanEmail)) {
          throw new common_1.HttpException({ error: 'Enter a valid email address.' }, common_1.HttpStatus.BAD_REQUEST);
        }
        if (cleanEmail !== user.email) {
          const taken = await userRepo.findOne({ where: { email: cleanEmail } });
          if (taken && taken._id !== user._id) {
            throw new common_1.HttpException({ error: 'That email is already in use.' }, common_1.HttpStatus.CONFLICT);
          }
          user.email = cleanEmail;
          emailChanged = true;
        }
      }
      await userRepo.save(user);
      if (emailChanged) {
        const token = await (0, shared_1.createToken)(user._id.toString(), user.email);
        res.cookie(shared_1.AUTH_COOKIE, token, COOKIE_OPTS);
      }
      return { ok: true, email: user.email, name: user.name };
    } catch (e) {
      if (e instanceof common_1.HttpException) throw e;
      console.error('Profile update error:', e);
      throw new common_1.HttpException(
        { error: 'Could not update profile.' },
        common_1.HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
};
exports.ProfileController = ProfileController;
__decorate(
  [
    (0, common_1.Get)(),
    __param(0, (0, common_1.Req)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', Promise),
  ],
  ProfileController.prototype,
  'get',
  null,
);
__decorate(
  [
    (0, common_1.Put)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object, Object, Object]),
    __metadata('design:returntype', Promise),
  ],
  ProfileController.prototype,
  'put',
  null,
);
exports.ProfileController = ProfileController = __decorate(
  [
    (0, common_1.Controller)('profile'),
    (0, common_1.UseGuards)(auth_guard_1.JwtAuthGuard),
    __metadata('design:paramtypes', [db_service_1.DbService]),
  ],
  ProfileController,
);
//# sourceMappingURL=profile.controller.js.map
