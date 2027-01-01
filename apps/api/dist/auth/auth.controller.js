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
exports.AuthController = void 0;
const common_1 = require('@nestjs/common');
const shared_1 = require('@portfolio/shared');
const auth_service_1 = require('./auth.service');
const COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 60 * 60 * 24 * 7 * 1000,
};
let AuthController = class AuthController {
  auth;
  constructor(auth) {
    this.auth = auth;
  }
  async login(body, res) {
    const email = String(body?.email || '');
    const password = String(body?.password || '');
    if (!email || !password) {
      throw new common_1.HttpException({ error: 'Email and password are required.' }, common_1.HttpStatus.BAD_REQUEST);
    }
    try {
      const result = await this.auth.login(email, password);
      if (!result) {
        throw new common_1.HttpException({ error: 'Invalid credentials.' }, common_1.HttpStatus.UNAUTHORIZED);
      }
      res.cookie(shared_1.AUTH_COOKIE, result.token, COOKIE_OPTS);
      return { ok: true, name: result.name };
    } catch (e) {
      if (e instanceof common_1.HttpException) throw e;
      console.error('Login error:', e);
      throw new common_1.HttpException({ error: 'Login failed.' }, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  logout(res) {
    res.clearCookie(shared_1.AUTH_COOKIE, { path: '/' });
    return { ok: true };
  }
  async session(req) {
    const session = await this.auth.session(req.cookies?.[shared_1.AUTH_COOKIE]);
    if (!session) throw new common_1.HttpException({ authenticated: false }, common_1.HttpStatus.UNAUTHORIZED);
    return { authenticated: true, email: session.email };
  }
};
exports.AuthController = AuthController;
__decorate(
  [
    (0, common_1.Post)('login'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object, Object]),
    __metadata('design:returntype', Promise),
  ],
  AuthController.prototype,
  'login',
  null,
);
__decorate(
  [
    (0, common_1.Post)('logout'),
    __param(0, (0, common_1.Res)({ passthrough: true })),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', void 0),
  ],
  AuthController.prototype,
  'logout',
  null,
);
__decorate(
  [
    (0, common_1.Get)('session'),
    __param(0, (0, common_1.Req)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', Promise),
  ],
  AuthController.prototype,
  'session',
  null,
);
exports.AuthController = AuthController = __decorate(
  [(0, common_1.Controller)('auth'), __metadata('design:paramtypes', [auth_service_1.AuthService])],
  AuthController,
);
//# sourceMappingURL=auth.controller.js.map
