import { Controller, Get, HttpException, HttpStatus, Param, Res } from '@nestjs/common';
import { Response } from 'express';
import { Project, Purchase, isUuid, presignGet, isRustFSConfigured } from '@portfolio/shared';
import { DbService } from '../db/db.service';

/**
 * GET /api/download/:token — one-time download endpoint.
 * The token is the unguessable capability issued after a successful
 * Paystack payment. On first use we verify the purchase is paid and the
 * token hasn't been used, mark it used, then redirect to a short-lived
 * presigned RustFS URL. Subsequent hits return 410 Gone.
 */
@Controller('download')
export class DownloadController {
  constructor(private readonly db: DbService) {}

  @Get(':token')
  async byToken(@Param('token') token: string, @Res() res: Response) {
    try {
      if (!isRustFSConfigured()) {
        throw new HttpException({ error: 'Download storage is not configured.' }, HttpStatus.SERVICE_UNAVAILABLE);
      }

      if (!/^[a-f0-9]{48}$/.test(token)) {
        throw new HttpException({ error: 'Invalid download link.' }, HttpStatus.NOT_FOUND);
      }

      const purchaseRepo = await this.db.getRepository(Purchase);
      const projectRepo = await this.db.getRepository(Project);
      const purchase = await purchaseRepo.findOne({ where: { downloadToken: token } });
      if (!purchase) {
        throw new HttpException({ error: 'Download link not found.' }, HttpStatus.NOT_FOUND);
      }
      if (purchase.status !== 'paid') {
        throw new HttpException({ error: 'Payment not completed.' }, HttpStatus.PAYMENT_REQUIRED);
      }
      if (purchase.downloadTokenUsed) {
        throw new HttpException(
          { error: 'This link has already been used. Use your purchase code to request a new link.' },
          HttpStatus.GONE,
        );
      }

      const project = await projectRepo.findOne({ where: { _id: purchase.projectId } });
      if (!project?.codeKey) {
        throw new HttpException({ error: 'Code archive missing.' }, HttpStatus.NOT_FOUND);
      }

      // Mark as used BEFORE redirecting — one-time semantics even if the
      // buyer refreshes or shares the link afterwards.
      purchase.downloadTokenUsed = true;
      purchase.downloadTokenUsedAt = new Date();
      await purchaseRepo.save(purchase);

      // Presigned URL valid for 5 minutes — long enough to start the download
      const url = await presignGet(project.codeKey, 300);
      return res.redirect(302, url);
    } catch (e) {
      if (e instanceof HttpException) throw e;
      console.error('Download error:', e);
      throw new HttpException({ error: 'Download failed.' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * GET /api/download/free/:id — free code download.
   * Only works for projects flagged downloadable with price 0. Paid
   * projects must go through the Paystack purchase flow instead.
   */
  @Get('free/:id')
  async free(@Param('id') id: string, @Res() res: Response) {
    try {
      if (!isRustFSConfigured()) {
        throw new HttpException({ error: 'Download storage is not configured.' }, HttpStatus.SERVICE_UNAVAILABLE);
      }

      if (!isUuid(id)) {
        throw new HttpException({ error: 'No free download available for this project.' }, HttpStatus.NOT_FOUND);
      }
      const projectRepo = await this.db.getRepository(Project);
      const project = await projectRepo.findOne({ where: { _id: id } });

      if (!project || !project.downloadable || !project.codeKey) {
        throw new HttpException({ error: 'No free download available for this project.' }, HttpStatus.NOT_FOUND);
      }
      if (project.price && project.price > 0) {
        // Paid product — redirect users to the purchase flow
        throw new HttpException({ error: 'This code requires purchase.', purchase: true }, HttpStatus.PAYMENT_REQUIRED);
      }

      const url = await presignGet(project.codeKey, 300);
      return res.redirect(302, url);
    } catch (e) {
      if (e instanceof HttpException) throw e;
      console.error('Free download error:', e);
      throw new HttpException({ error: 'Download failed.' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
