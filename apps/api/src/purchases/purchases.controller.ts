import { Body, Controller, Get, Headers, HttpException, HttpStatus, Post, Query, Req, UseGuards } from '@nestjs/common';
import { createHmac, randomBytes, timingSafeEqual } from 'crypto';
import { Request } from 'express';
import { In } from 'typeorm';
import {
  CartOrder,
  Project,
  Purchase,
  initializeTransaction,
  isPaystackConfigured,
  sendEmail,
  baseEmailTemplate,
  isEmailConfigured,
  siteUrl,
  isUuid,
} from '@portfolio/shared';
import { DbService } from '../db/db.service';
import { PurchasesService } from './purchases.service';
import { escapeHtml } from '../messages/messages.controller';
import { JwtAuthGuard } from '../auth/auth.guard';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Controller('purchases')
export class PurchasesController {
  constructor(
    private readonly db: DbService,
    private readonly purchases: PurchasesService,
  ) {}

  /**
   * GET /api/purchases — admin only. Paginated purchase list for the
   * portal "Sales & downloads" view. Query: ?page=N (10 per page).
   */
  @Get()
  @UseGuards(JwtAuthGuard)
  async list(@Query('page') page?: string) {
    try {
      const repo = await this.db.getRepository(Purchase);
      const p = Math.max(1, Number(page) || 1);
      const [purchases, total] = await Promise.all([
        repo.find({ order: { createdAt: 'DESC' }, skip: (p - 1) * 10, take: 10 }),
        repo.count(),
      ]);
      return { purchases, page: p, totalPages: Math.max(1, Math.ceil(total / 10)), total };
    } catch (e) {
      console.error('Purchases list error:', e);
      throw new HttpException({ error: 'Failed to load purchases.' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * POST /api/purchases/init — start a Paystack payment for a project's
   * code archive. Body: { projectId, email }
   */
  @Post('init')
  async init(@Body() body: { projectId?: string; email?: string }) {
    try {
      if (!isPaystackConfigured()) {
        throw new HttpException({ error: 'Payments are not configured yet.' }, HttpStatus.SERVICE_UNAVAILABLE);
      }

      const projectId = body?.projectId;
      const cleanEmail = String(body?.email || '')
        .trim()
        .toLowerCase();

      if (!projectId) throw new HttpException({ error: 'projectId is required.' }, HttpStatus.BAD_REQUEST);
      if (!EMAIL_RE.test(cleanEmail)) {
        throw new HttpException(
          { error: 'A valid email is required to receive your download link.' },
          HttpStatus.BAD_REQUEST,
        );
      }

      if (!isUuid(String(projectId))) {
        throw new HttpException({ error: 'Project not found.' }, HttpStatus.NOT_FOUND);
      }
      const projectRepo = await this.db.getRepository(Project);
      const project = await projectRepo.findOne({ where: { _id: String(projectId) } });
      if (!project) throw new HttpException({ error: 'Project not found.' }, HttpStatus.NOT_FOUND);
      if (!project.downloadable || !project.codeKey) {
        throw new HttpException({ error: 'This project has no downloadable code.' }, HttpStatus.BAD_REQUEST);
      }
      if (!project.price || project.price <= 0) {
        throw new HttpException(
          { error: 'This code is free — use the free download instead.' },
          HttpStatus.BAD_REQUEST,
        );
      }

      // Unique Paystack reference for this attempt
      const reference = `vm-${project._id.toString().slice(-6)}-${randomBytes(8).toString('hex')}`;

      const purchaseRepo = await this.db.getRepository(Purchase);
      await purchaseRepo.save(
        purchaseRepo.create({
          projectId: project._id,
          projectTitle: project.title,
          email: cleanEmail,
          amount: project.price,
          currency: 'USD',
          paystackReference: reference,
          status: 'pending',
        }),
      );

      const callbackUrl = `${siteUrl()}/download?reference=${reference}`;
      const { authorizationUrl } = await initializeTransaction({
        email: cleanEmail,
        amountUsd: project.price,
        reference,
        callbackUrl,
        metadata: { projectId: project._id.toString(), projectTitle: project.title },
      });

      return { ok: true, authorizationUrl };
    } catch (e) {
      if (e instanceof HttpException) throw e;
      console.error('Purchase init error:', e);
      throw new HttpException(
        { error: 'Could not start payment. Please try again.' },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * POST /api/purchases/init-cart — start ONE Paystack checkout covering
   * multiple projects (the shopping cart). Body: { email, projectIds: string[] }
   */
  @Post('init-cart')
  async initCart(@Body() body: { email?: string; projectIds?: string[] }) {
    try {
      if (!isPaystackConfigured()) {
        throw new HttpException({ error: 'Payments are not configured yet.' }, HttpStatus.SERVICE_UNAVAILABLE);
      }

      const cleanEmail = String(body?.email || '')
        .trim()
        .toLowerCase();
      const projectIds = body?.projectIds;

      if (!Array.isArray(projectIds) || projectIds.length === 0) {
        throw new HttpException({ error: 'Your cart is empty.' }, HttpStatus.BAD_REQUEST);
      }
      if (!EMAIL_RE.test(cleanEmail)) {
        throw new HttpException(
          { error: 'A valid email is required to receive your download links.' },
          HttpStatus.BAD_REQUEST,
        );
      }

      // Dedupe ids and require valid UUIDs
      const ids = [...new Set(projectIds.map(String))];
      if (ids.length === 0 || !ids.every(isUuid)) {
        throw new HttpException({ error: 'Your cart is empty.' }, HttpStatus.BAD_REQUEST);
      }

      const projectRepo = await this.db.getRepository(Project);
      const projects = await projectRepo.find({ where: { _id: In(ids) } });
      if (projects.length !== ids.length) {
        throw new HttpException({ error: 'Some items in your cart no longer exist.' }, HttpStatus.BAD_REQUEST);
      }

      // Every cart item must be a paid downloadable project with a zip
      const invalid = projects.filter((p) => !p.downloadable || !p.codeKey || !p.price || p.price <= 0);
      if (invalid.length > 0) {
        throw new HttpException(
          { error: `Not purchasable: ${invalid.map((p) => p.title).join(', ')}` },
          HttpStatus.BAD_REQUEST,
        );
      }

      const items = projects.map((p) => ({
        projectId: p._id,
        projectTitle: p.title,
        amount: p.price,
      }));
      const total = items.reduce((sum, i) => sum + i.amount, 0);
      const reference = `vm-cart-${randomBytes(8).toString('hex')}`;

      const orderRepo = await this.db.getRepository(CartOrder);
      await orderRepo.save(
        orderRepo.create({
          email: cleanEmail,
          items,
          total,
          currency: 'USD',
          paystackReference: reference,
          status: 'pending',
        }),
      );

      const callbackUrl = `${siteUrl()}/download?reference=${reference}`;
      const { authorizationUrl } = await initializeTransaction({
        email: cleanEmail,
        amountUsd: total,
        reference,
        callbackUrl,
        metadata: { cart: true, items: items.map((i) => i.projectTitle) },
      });

      return { ok: true, authorizationUrl };
    } catch (e) {
      if (e instanceof HttpException) throw e;
      console.error('Cart init error:', e);
      throw new HttpException(
        { error: 'Could not start checkout. Please try again.' },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * POST /api/purchases/reissue — buyer self-service.
   * If a buyer lost their one-time link, they can prove ownership with
   * their purchase code + email and receive a fresh one-time link.
   * Body: { code, email }
   */
  @Post('reissue')
  async reissue(@Body() body: { code?: string; email?: string }) {
    try {
      const cleanCode = String(body?.code || '')
        .trim()
        .toUpperCase();
      const cleanEmail = String(body?.email || '')
        .trim()
        .toLowerCase();

      if (!cleanCode || !EMAIL_RE.test(cleanEmail)) {
        throw new HttpException({ error: 'Purchase code and valid email are required.' }, HttpStatus.BAD_REQUEST);
      }

      const purchaseRepo = await this.db.getRepository(Purchase);
      const purchase = await purchaseRepo.findOne({
        where: { downloadCode: cleanCode, email: cleanEmail, status: 'paid' },
      });

      // Generic failure — don't reveal whether the code exists
      if (!purchase) {
        throw new HttpException({ error: 'No matching purchase found.' }, HttpStatus.NOT_FOUND);
      }

      // Issue a fresh one-time token and email it
      purchase.downloadToken = randomBytes(24).toString('hex');
      purchase.downloadTokenUsed = false;
      purchase.downloadTokenUsedAt = null;
      await purchaseRepo.save(purchase);

      const downloadUrl = `${siteUrl()}/api/download/${purchase.downloadToken}`;
      const esc = escapeHtml;

      if (isEmailConfigured()) {
        await sendEmail(
          purchase.email,
          `New download link — ${purchase.projectTitle}`,
          baseEmailTemplate(
            'Your new download link',
            `<p>Here's a fresh one-time download link for <strong>${esc(purchase.projectTitle)}</strong>:</p>
             <p><a href="${downloadUrl}" style="display:inline-block;background:#a05a2c;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600;">Download the code (zip)</a></p>
             <p style="color:#797979;font-size:13px;">This link works <strong>once only</strong>.</p>`,
          ),
        );
      }

      return { ok: true };
    } catch (e) {
      if (e instanceof HttpException) throw e;
      console.error('Reissue error:', e);
      throw new HttpException({ error: 'Could not reissue link.' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * GET /api/purchases/verify?reference=... — Paystack redirects the buyer
   * here after checkout. Verifies the transaction and fulfills the purchase
   * (single item or cart order).
   */
  @Get('verify')
  async verify(@Query('reference') reference?: string) {
    try {
      if (!reference) throw new HttpException({ error: 'Missing reference.' }, HttpStatus.BAD_REQUEST);

      const ok = await this.purchases.fulfill(reference);
      const purchaseRepo = await this.db.getRepository(Purchase);
      const orderRepo = await this.db.getRepository(CartOrder);
      const purchase = await purchaseRepo.findOne({ where: { paystackReference: reference } });
      const cartOrder = await orderRepo.findOne({ where: { paystackReference: reference } });

      if (ok) {
        return {
          ok: true,
          status: 'paid',
          downloadCode: purchase?.downloadCode,
          items: cartOrder?.items.length,
        };
      }
      return { ok: false, status: purchase?.status || cartOrder?.status || 'pending' };
    } catch (e) {
      if (e instanceof HttpException) throw e;
      console.error('Purchase verify error:', e);
      throw new HttpException({ error: 'Verification failed.' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * POST /api/purchases/webhook — Paystack server-to-server webhook.
   * Validates the x-paystack-signature HMAC before fulfilling.
   */
  @Post('webhook')
  async webhook(@Req() req: Request, @Headers('x-paystack-signature') signature?: string) {
    try {
      const secret = process.env.PAYSTACK_SECRET_KEY;
      if (!secret) throw new HttpException({ error: 'Not configured.' }, HttpStatus.SERVICE_UNAVAILABLE);

      const rawBody = (req as Request & { rawBody?: Buffer }).rawBody;
      if (!rawBody) throw new HttpException({ error: 'Missing raw body.' }, HttpStatus.BAD_REQUEST);

      // HMAC-SHA512 of the raw body using the secret key
      const expected = createHmac('sha512', secret).update(rawBody).digest('hex');
      const a = Buffer.from(signature || '');
      const b = Buffer.from(expected);
      if (a.length !== b.length || !timingSafeEqual(a, b)) {
        throw new HttpException({ error: 'Invalid signature.' }, HttpStatus.UNAUTHORIZED);
      }

      const event = JSON.parse(rawBody.toString('utf8'));
      if (event.event === 'charge.success' && event.data?.reference) {
        const ref = event.data.reference as string;
        await this.purchases.fulfill(ref);
      }

      return { ok: true };
    } catch (e) {
      if (e instanceof HttpException) throw e;
      console.error('Webhook error:', e);
      throw new HttpException({ error: 'Webhook failed.' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
