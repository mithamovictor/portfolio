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
exports.ProjectsController = void 0;
const common_1 = require('@nestjs/common');
const platform_express_1 = require('@nestjs/platform-express');
const crypto_1 = require('crypto');
const shared_1 = require('@portfolio/shared');
const db_service_1 = require('../db/db.service');
const auth_guard_1 = require('../auth/auth.guard');
const MAX_ZIP_BYTES = 50 * 1024 * 1024;
let ProjectsController = class ProjectsController {
  db;
  constructor(db) {
    this.db = db;
  }
  async list(featured, downloadable, recent, limit) {
    try {
      const repo = await this.db.getRepository(shared_1.Project);
      const where = { visible: true };
      if (featured === 'true') where.featured = true;
      if (downloadable === 'true') where.downloadable = true;
      const projects = await repo.find({
        where,
        order: recent === 'true' ? { year: 'DESC', order: 'DESC' } : { order: 'ASC', createdAt: 'DESC' },
        take: limit ? Number(limit) : undefined,
      });
      return { projects };
    } catch (e) {
      console.error('Projects GET error:', e);
      throw new common_1.HttpException(
        { error: 'Failed to load projects.' },
        common_1.HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  async manage() {
    try {
      const repo = await this.db.getRepository(shared_1.Project);
      const projects = await repo.find({ order: { order: 'ASC', createdAt: 'DESC' } });
      return { projects };
    } catch (e) {
      console.error('Projects manage GET error:', e);
      throw new common_1.HttpException(
        { error: 'Failed to load projects.' },
        common_1.HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  async create(body) {
    try {
      const repo = await this.db.getRepository(shared_1.Project);
      if (!body.title)
        throw new common_1.HttpException({ error: 'Title is required.' }, common_1.HttpStatus.BAD_REQUEST);
      const project = await repo.save(
        repo.create({
          title: body.title,
          year: body.year || '',
          image: body.image || '',
          problem: body.problem || '',
          solution: body.solution || '',
          stack: body.stack || '',
          outcome: body.outcome || '',
          link: body.link || '#',
          featured: Boolean(body.featured),
          downloadable: Boolean(body.downloadable),
          visible: body.visible !== false,
          price: Number(body.price) || 0,
          order: Number(body.order) || 0,
        }),
      );
      return { ok: true, project };
    } catch (e) {
      if (e instanceof common_1.HttpException) throw e;
      console.error('Project create error:', e);
      throw new common_1.HttpException(
        { error: 'Failed to create project.' },
        common_1.HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  async update(id, body) {
    try {
      if (!(0, shared_1.isUuid)(id))
        throw new common_1.HttpException({ error: 'Project not found.' }, common_1.HttpStatus.NOT_FOUND);
      const repo = await this.db.getRepository(shared_1.Project);
      const allowed = {};
      for (const key of [
        'title',
        'year',
        'image',
        'problem',
        'solution',
        'stack',
        'outcome',
        'link',
        'featured',
        'downloadable',
        'visible',
        'price',
        'order',
        'codeKey',
      ]) {
        if (body[key] !== undefined) allowed[key] = body[key];
      }
      if (body.price !== undefined) allowed.price = Number(body.price) || 0;
      if (body.order !== undefined) allowed.order = Number(body.order) || 0;
      const project = await repo.findOne({ where: { _id: id } });
      if (!project) throw new common_1.HttpException({ error: 'Project not found.' }, common_1.HttpStatus.NOT_FOUND);
      const updated = await repo.save(repo.merge(project, allowed));
      return { ok: true, project: updated };
    } catch (e) {
      if (e instanceof common_1.HttpException) throw e;
      console.error('Project update error:', e);
      throw new common_1.HttpException(
        { error: 'Failed to update project.' },
        common_1.HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  async remove(id) {
    try {
      if (!(0, shared_1.isUuid)(id))
        throw new common_1.HttpException({ error: 'Project not found.' }, common_1.HttpStatus.NOT_FOUND);
      const repo = await this.db.getRepository(shared_1.Project);
      const project = await repo.findOne({ where: { _id: id } });
      if (!project) throw new common_1.HttpException({ error: 'Project not found.' }, common_1.HttpStatus.NOT_FOUND);
      if (project.codeKey && (0, shared_1.isRustFSConfigured)()) {
        try {
          await (0, shared_1.deleteObject)(project.codeKey);
        } catch (e) {
          console.warn('Failed to delete RustFS object:', project.codeKey, e);
        }
      }
      await repo.remove(project);
      return { ok: true };
    } catch (e) {
      if (e instanceof common_1.HttpException) throw e;
      console.error('Project delete error:', e);
      throw new common_1.HttpException(
        { error: 'Failed to delete project.' },
        common_1.HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  async uploadCode(id, file) {
    try {
      if (!(0, shared_1.isRustFSConfigured)()) {
        throw new common_1.HttpException(
          { error: 'RustFS is not configured.' },
          common_1.HttpStatus.SERVICE_UNAVAILABLE,
        );
      }
      if (!(0, shared_1.isUuid)(id))
        throw new common_1.HttpException({ error: 'Project not found.' }, common_1.HttpStatus.NOT_FOUND);
      const repo = await this.db.getRepository(shared_1.Project);
      const project = await repo.findOne({ where: { _id: id } });
      if (!project) throw new common_1.HttpException({ error: 'Project not found.' }, common_1.HttpStatus.NOT_FOUND);
      if (!file) throw new common_1.HttpException({ error: 'No file uploaded.' }, common_1.HttpStatus.BAD_REQUEST);
      if (file.size > MAX_ZIP_BYTES) {
        throw new common_1.HttpException(
          { error: 'File too large (max 50 MB).' },
          common_1.HttpStatus.PAYLOAD_TOO_LARGE,
        );
      }
      if (!file.originalname.toLowerCase().endsWith('.zip')) {
        throw new common_1.HttpException({ error: 'Only .zip files are accepted.' }, common_1.HttpStatus.BAD_REQUEST);
      }
      const key = `code/${project._id.toString()}-${(0, crypto_1.randomBytes)(6).toString('hex')}.zip`;
      await (0, shared_1.putObject)(key, file.buffer, 'application/zip');
      if (project.codeKey) {
        try {
          await (0, shared_1.deleteObject)(project.codeKey);
        } catch {}
      }
      project.codeKey = key;
      project.downloadable = true;
      await repo.save(project);
      return { ok: true, codeKey: key };
    } catch (e) {
      if (e instanceof common_1.HttpException) throw e;
      console.error('Code upload error:', e);
      throw new common_1.HttpException({ error: 'Upload failed.' }, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  async removeCode(id) {
    try {
      if (!(0, shared_1.isUuid)(id))
        throw new common_1.HttpException({ error: 'Project not found.' }, common_1.HttpStatus.NOT_FOUND);
      const repo = await this.db.getRepository(shared_1.Project);
      const project = await repo.findOne({ where: { _id: id } });
      if (!project) throw new common_1.HttpException({ error: 'Project not found.' }, common_1.HttpStatus.NOT_FOUND);
      if (project.codeKey && (0, shared_1.isRustFSConfigured)()) {
        await (0, shared_1.deleteObject)(project.codeKey).catch(() => {});
      }
      project.codeKey = null;
      await repo.save(project);
      return { ok: true };
    } catch (e) {
      if (e instanceof common_1.HttpException) throw e;
      console.error('Code delete error:', e);
      throw new common_1.HttpException({ error: 'Failed to remove code.' }, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
};
exports.ProjectsController = ProjectsController;
__decorate(
  [
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('featured')),
    __param(1, (0, common_1.Query)('downloadable')),
    __param(2, (0, common_1.Query)('recent')),
    __param(3, (0, common_1.Query)('limit')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, String, String]),
    __metadata('design:returntype', Promise),
  ],
  ProjectsController.prototype,
  'list',
  null,
);
__decorate(
  [
    (0, common_1.Get)('manage'),
    (0, common_1.UseGuards)(auth_guard_1.JwtAuthGuard),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', []),
    __metadata('design:returntype', Promise),
  ],
  ProjectsController.prototype,
  'manage',
  null,
);
__decorate(
  [
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', Promise),
  ],
  ProjectsController.prototype,
  'create',
  null,
);
__decorate(
  [
    (0, common_1.Put)(':id'),
    (0, common_1.UseGuards)(auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object]),
    __metadata('design:returntype', Promise),
  ],
  ProjectsController.prototype,
  'update',
  null,
);
__decorate(
  [
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('id')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  ProjectsController.prototype,
  'remove',
  null,
);
__decorate(
  [
    (0, common_1.Post)(':id/code'),
    (0, common_1.UseGuards)(auth_guard_1.JwtAuthGuard),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object]),
    __metadata('design:returntype', Promise),
  ],
  ProjectsController.prototype,
  'uploadCode',
  null,
);
__decorate(
  [
    (0, common_1.Delete)(':id/code'),
    (0, common_1.UseGuards)(auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('id')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  ProjectsController.prototype,
  'removeCode',
  null,
);
exports.ProjectsController = ProjectsController = __decorate(
  [(0, common_1.Controller)('projects'), __metadata('design:paramtypes', [db_service_1.DbService])],
  ProjectsController,
);
//# sourceMappingURL=projects.controller.js.map
