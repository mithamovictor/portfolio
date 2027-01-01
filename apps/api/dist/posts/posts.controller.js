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
exports.PostsController = void 0;
const common_1 = require('@nestjs/common');
const shared_1 = require('@portfolio/shared');
let PostsController = class PostsController {
  async list(page, limit, skip) {
    try {
      if (page) {
        return await (0, shared_1.getBlogPostsPage)(Number(page) || 1);
      }
      const posts = await (0, shared_1.getBlogPosts)({
        limit: limit ? Number(limit) : undefined,
        skip: skip ? Number(skip) : undefined,
      });
      return { posts };
    } catch (e) {
      console.error('Posts GET error:', e);
      throw new common_1.HttpException({ error: 'Failed to load posts.' }, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
};
exports.PostsController = PostsController;
__decorate(
  [
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('skip')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, String]),
    __metadata('design:returntype', Promise),
  ],
  PostsController.prototype,
  'list',
  null,
);
exports.PostsController = PostsController = __decorate([(0, common_1.Controller)('posts')], PostsController);
//# sourceMappingURL=posts.controller.js.map
