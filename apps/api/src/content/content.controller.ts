import { Body, Controller, Get, HttpException, HttpStatus, Put, UseGuards } from '@nestjs/common';
import { SiteContent } from '@portfolio/shared';
import { DbService } from '../db/db.service';
import { JwtAuthGuard } from '../auth/auth.guard';

@Controller('content')
export class ContentController {
  constructor(private readonly db: DbService) {}

  /** GET /api/content — public. Returns the SiteContent row. */
  @Get()
  async get() {
    try {
      const repo = await this.db.getRepository(SiteContent);
      const content = await repo.findOne({ where: { key: 'main' } });
      return { content };
    } catch (e) {
      console.error('Content GET error:', e);
      throw new HttpException({ error: 'Failed to load content.' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /** PUT /api/content — admin only. Upserts the SiteContent row. */
  @Put()
  @UseGuards(JwtAuthGuard)
  async put(@Body() body: Record<string, unknown>) {
    try {
      const repo = await this.db.getRepository(SiteContent);

      // Whitelist editable fields — never trust arbitrary keys from the client
      const allowed: Partial<SiteContent> = {};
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
      ] as const) {
        if (body[key] !== undefined) (allowed as Record<string, unknown>)[key] = body[key];
      }

      const existing = await repo.findOne({ where: { key: 'main' } });
      const doc = existing
        ? await repo.save(repo.merge(existing, allowed))
        : await repo.save(repo.create({ key: 'main', ...allowed }));

      return { ok: true, content: doc };
    } catch (e) {
      console.error('Content PUT error:', e);
      throw new HttpException({ error: 'Failed to update content.' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
