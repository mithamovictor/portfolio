import { Injectable } from '@nestjs/common';
import { randomBytes } from 'crypto';
import {
  CartOrder,
  Purchase,
  Project,
  sendEmail,
  baseEmailTemplate,
  isEmailConfigured,
  siteUrl,
  verifyTransaction,
} from '@portfolio/shared';
import { DbService } from '../db/db.service';
import { escapeHtml } from '../messages/messages.controller';

/**
 * Purchase fulfillment — shared by the verify endpoint and the Paystack
 * webhook. Marks purchases/orders paid, generates proof-of-purchase codes
 * and one-time download tokens, then emails the buyer their links.
 * Idempotent: safe to call multiple times for the same reference.
 */
@Injectable()
export class PurchasesService {
  constructor(private readonly db: DbService) {}

  async fulfillPurchase(reference: string): Promise<boolean> {
    const purchaseRepo = await this.db.getRepository(Purchase);
    const projectRepo = await this.db.getRepository(Project);
    const purchase = await purchaseRepo.findOne({ where: { paystackReference: reference } });
    if (!purchase) return false;
    if (purchase.status === 'paid') return true; // already fulfilled

    // Ask Paystack for the authoritative transaction state
    const tx = await verifyTransaction(reference);
    if (!tx || tx.status !== 'success') return false;

    const project = await projectRepo.findOne({ where: { _id: purchase.projectId } });
    if (!project || !project.codeKey) return false;

    const downloadCode = `VM-${randomBytes(4).toString('hex').toUpperCase()}`;
    const downloadToken = randomBytes(24).toString('hex');

    purchase.status = 'paid';
    purchase.downloadCode = downloadCode;
    purchase.downloadToken = downloadToken;
    purchase.downloadTokenUsed = false;
    await purchaseRepo.save(purchase);

    const downloadUrl = `${siteUrl()}/api/download/${downloadToken}`;
    const esc = escapeHtml;

    if (isEmailConfigured()) {
      await sendEmail(
        purchase.email,
        `Your code is ready — ${purchase.projectTitle}`,
        baseEmailTemplate(
          'Purchase confirmed',
          `<p>Thanks for your purchase!</p>
           <p><strong>${esc(purchase.projectTitle)}</strong> — code <code>${downloadCode}</code></p>
           <p><a href="${downloadUrl}" style="display:inline-block;background:#d4af37;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600;">Download the code (zip)</a></p>
           <p style="color:#797979;font-size:13px;">This link works <strong>once only</strong>. If you need it again, use your code <strong>${downloadCode}</strong> to request a new link.</p>`,
        ),
      );
    }

    return true;
  }

  /**
   * fulfillCartOrder — counterpart to fulfillPurchase for multi-item
   * checkouts. Verifies the single Paystack transaction, then creates one
   * paid Purchase per cart item (each with its own proof-of-purchase code
   * and one-time download token) and emails the buyer all their links in
   * a single message. Idempotent via the CartOrder status check.
   */
  async fulfillCartOrder(reference: string): Promise<boolean> {
    const orderRepo = await this.db.getRepository(CartOrder);
    const purchaseRepo = await this.db.getRepository(Purchase);
    const order = await orderRepo.findOne({ where: { paystackReference: reference } });
    if (!order) return false;
    if (order.status === 'paid') return true; // already fulfilled

    const tx = await verifyTransaction(reference);
    if (!tx || tx.status !== 'success') return false;

    const esc = escapeHtml;

    // One Purchase doc per item — reuses the existing one-time download flow
    const fulfilled: { title: string; code: string; url: string }[] = [];
    for (const [i, item] of order.items.entries()) {
      const downloadCode = `VM-${randomBytes(4).toString('hex').toUpperCase()}`;
      const downloadToken = randomBytes(24).toString('hex');
      await purchaseRepo.save(
        purchaseRepo.create({
          projectId: item.projectId,
          projectTitle: item.projectTitle,
          email: order.email,
          amount: item.amount,
          currency: order.currency || 'USD',
          // Suffix keeps paystackReference unique per item while tracing to the cart ref
          paystackReference: `${reference}-${i}`,
          status: 'paid',
          downloadCode,
          downloadToken,
          downloadTokenUsed: false,
        }),
      );
      fulfilled.push({
        title: item.projectTitle,
        code: downloadCode,
        url: `${siteUrl()}/api/download/${downloadToken}`,
      });
    }

    order.status = 'paid';
    await orderRepo.save(order);

    if (isEmailConfigured() && fulfilled.length > 0) {
      const rows = fulfilled
        .map(
          (f) =>
            `<p style="margin:14px 0;"><strong>${esc(f.title)}</strong><br/>
             Code: <code>${f.code}</code><br/>
             <a href="${f.url}" style="display:inline-block;margin-top:6px;background:#d4af37;color:#fff;padding:10px 22px;border-radius:8px;text-decoration:none;font-weight:600;">Download (one-time link)</a></p>`,
        )
        .join('');
      await sendEmail(
        order.email,
        `Your ${fulfilled.length} code${fulfilled.length > 1 ? 's are' : ' is'} ready`,
        baseEmailTemplate(
          'Purchase confirmed',
          `<p>Thanks for your purchase!</p>${rows}
           <p style="color:#797979;font-size:13px;">Each link works <strong>once only</strong>. Use the purchase codes above to request a new link anytime.</p>`,
        ),
      );
    }

    return true;
  }

  /** Dispatch to single-item or cart fulfillment based on the reference prefix. */
  async fulfill(reference: string): Promise<boolean> {
    return reference.startsWith('vm-cart-') ? this.fulfillCartOrder(reference) : this.fulfillPurchase(reference);
  }
}
