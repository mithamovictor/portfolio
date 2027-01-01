import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { randomBytes } from 'crypto';
import { FindOptionsWhere } from 'typeorm';
import { Project, isUuid, deleteObject, isRustFSConfigured, putObject } from '@portfolio/shared';
import { DbService } from '../db/db.service';
import { JwtAuthGuard } from '../auth/auth.guard';

/** Max upload size for code archives (50 MB) */
const MAX_ZIP_BYTES = 50 * 1024 * 1024;

@Controller('projects')
export class ProjectsController {
  constructor(private readonly db: DbService) {}

  /**
   * GET /api/projects — public list of projects.
   * Query params: ?featured=true, ?downloadable=true, ?recent=true&limit=N
   */
  @Get()
  async list(
    @Query('featured') featured?: string,
    @Query('downloadable') downloadable?: string,
    @Query('recent') recent?: string,
    @Query('limit') limit?: string,
  ) {
    try {
      const repo = await this.db.getRepository(Project);
      const where: FindOptionsWhere<Project> = { visible: true };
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
      throw new HttpException({ error: 'Failed to load projects.' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * GET /api/projects/manage — admin only. ALL projects (including
   * hidden) ordered for the portal manager.
   */
  @Get('manage')
  @UseGuards(JwtAuthGuard)
  async manage() {
    try {
      const repo = await this.db.getRepository(Project);
      const projects = await repo.find({ order: { order: 'ASC', createdAt: 'DESC' } });
      return { projects };
    } catch (e) {
      console.error('Projects manage GET error:', e);
      throw new HttpException({ error: 'Failed to load projects.' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /** POST /api/projects — admin only. Creates a project. */
  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() body: Record<string, unknown>) {
    try {
      const repo = await this.db.getRepository(Project);
      if (!body.title) throw new HttpException({ error: 'Title is required.' }, HttpStatus.BAD_REQUEST);

      const project = await repo.save(
        repo.create({
          title: body.title as string,
          year: (body.year as string) || '',
          image: (body.image as string) || '',
          problem: (body.problem as string) || '',
          solution: (body.solution as string) || '',
          stack: (body.stack as string) || '',
          outcome: (body.outcome as string) || '',
          link: (body.link as string) || '#',
          featured: Boolean(body.featured),
          downloadable: Boolean(body.downloadable),
          visible: body.visible !== false,
          price: Number(body.price) || 0,
          order: Number(body.order) || 0,
        }),
      );
      return { ok: true, project };
    } catch (e) {
      if (e instanceof HttpException) throw e;
      console.error('Project create error:', e);
      throw new HttpException({ error: 'Failed to create project.' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /** PUT /api/projects/:id — admin only. Updates a project. */
  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    try {
      if (!isUuid(id)) throw new HttpException({ error: 'Project not found.' }, HttpStatus.NOT_FOUND);
      const repo = await this.db.getRepository(Project);

      const allowed: Partial<Project> = {};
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
      ] as const) {
        if (body[key] !== undefined) (allowed as Record<string, unknown>)[key] = body[key];
      }
      if (body.price !== undefined) allowed.price = Number(body.price) || 0;
      if (body.order !== undefined) allowed.order = Number(body.order) || 0;

      const project = await repo.findOne({ where: { _id: id } });
      if (!project) throw new HttpException({ error: 'Project not found.' }, HttpStatus.NOT_FOUND);
      const updated = await repo.save(repo.merge(project, allowed));
      return { ok: true, project: updated };
    } catch (e) {
      if (e instanceof HttpException) throw e;
      console.error('Project update error:', e);
      throw new HttpException({ error: 'Failed to update project.' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /** DELETE /api/projects/:id — admin only. Removes project + RustFS archive. */
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(@Param('id') id: string) {
    try {
      if (!isUuid(id)) throw new HttpException({ error: 'Project not found.' }, HttpStatus.NOT_FOUND);
      const repo = await this.db.getRepository(Project);
      const project = await repo.findOne({ where: { _id: id } });
      if (!project) throw new HttpException({ error: 'Project not found.' }, HttpStatus.NOT_FOUND);

      if (project.codeKey && isRustFSConfigured()) {
        try {
          await deleteObject(project.codeKey);
        } catch (e) {
          console.warn('Failed to delete RustFS object:', project.codeKey, e);
        }
      }

      await repo.remove(project);
      return { ok: true };
    } catch (e) {
      if (e instanceof HttpException) throw e;
      console.error('Project delete error:', e);
      throw new HttpException({ error: 'Failed to delete project.' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * POST /api/projects/:id/code — admin only.
   * Accepts multipart/form-data with a `file` field (zip). Uploads to
   * RustFS under `code/<projectId>-<random>.zip`.
   */
  @Post(':id/code')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  async uploadCode(@Param('id') id: string, @UploadedFile() file?: Express.Multer.File) {
    try {
      if (!isRustFSConfigured()) {
        throw new HttpException({ error: 'RustFS is not configured.' }, HttpStatus.SERVICE_UNAVAILABLE);
      }
      if (!isUuid(id)) throw new HttpException({ error: 'Project not found.' }, HttpStatus.NOT_FOUND);
      const repo = await this.db.getRepository(Project);
      const project = await repo.findOne({ where: { _id: id } });
      if (!project) throw new HttpException({ error: 'Project not found.' }, HttpStatus.NOT_FOUND);

      if (!file) throw new HttpException({ error: 'No file uploaded.' }, HttpStatus.BAD_REQUEST);
      if (file.size > MAX_ZIP_BYTES) {
        throw new HttpException({ error: 'File too large (max 50 MB).' }, HttpStatus.PAYLOAD_TOO_LARGE);
      }
      if (!file.originalname.toLowerCase().endsWith('.zip')) {
        throw new HttpException({ error: 'Only .zip files are accepted.' }, HttpStatus.BAD_REQUEST);
      }

      const key = `code/${project._id.toString()}-${randomBytes(6).toString('hex')}.zip`;
      await putObject(key, file.buffer, 'application/zip');

      if (project.codeKey) {
        try {
          await deleteObject(project.codeKey);
        } catch {
          /* best-effort cleanup of the old object */
        }
      }

      project.codeKey = key;
      project.downloadable = true;
      await repo.save(project);

      return { ok: true, codeKey: key };
    } catch (e) {
      if (e instanceof HttpException) throw e;
      console.error('Code upload error:', e);
      throw new HttpException({ error: 'Upload failed.' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /** DELETE /api/projects/:id/code — admin only. Removes the archive. */
  @Delete(':id/code')
  @UseGuards(JwtAuthGuard)
  async removeCode(@Param('id') id: string) {
    try {
      if (!isUuid(id)) throw new HttpException({ error: 'Project not found.' }, HttpStatus.NOT_FOUND);
      const repo = await this.db.getRepository(Project);
      const project = await repo.findOne({ where: { _id: id } });
      if (!project) throw new HttpException({ error: 'Project not found.' }, HttpStatus.NOT_FOUND);

      if (project.codeKey && isRustFSConfigured()) {
        await deleteObject(project.codeKey).catch(() => {});
      }
      project.codeKey = null;
      await repo.save(project);

      return { ok: true };
    } catch (e) {
      if (e instanceof HttpException) throw e;
      console.error('Code delete error:', e);
      throw new HttpException({ error: 'Failed to remove code.' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
