import { Controller, Get, UseGuards } from '@nestjs/common';
import { ContactMessage, Project, Purchase } from '@portfolio/shared';
import { DbService } from '../db/db.service';
import { JwtAuthGuard } from '../auth/auth.guard';

/** GET /api/portal/overview — admin dashboard counters. */
@Controller('portal')
@UseGuards(JwtAuthGuard)
export class PortalController {
  constructor(private readonly db: DbService) {}

  @Get('overview')
  async overview() {
    const projectRepo = await this.db.getRepository(Project);
    const messageRepo = await this.db.getRepository(ContactMessage);
    const purchaseRepo = await this.db.getRepository(Purchase);
    const [projects, messages, unread, purchases, revenueRow] = await Promise.all([
      projectRepo.count(),
      messageRepo.count(),
      messageRepo.count({ where: { read: false } }),
      purchaseRepo.count({ where: { status: 'paid' } }),
      purchaseRepo
        .createQueryBuilder('purchase')
        .select('COALESCE(SUM(purchase.amount), 0)', 'total')
        .where('purchase.status = :status', { status: 'paid' })
        .getRawOne<{ total: string | number }>(),
    ]);
    return {
      projects,
      messages,
      unread,
      purchases,
      revenue: Number(revenueRow?.total ?? 0),
    };
  }
}
