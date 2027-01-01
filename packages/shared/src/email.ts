import { readFile } from 'fs/promises';
import path from 'path';
import { TransactionalEmailsApi, SendSmtpEmail } from '@getbrevo/brevo';

const BREVO_API_KEY = process.env.BREVO_API_KEY;
const FROM_EMAIL = process.env.BREVO_FROM_EMAIL || 'hello@mithamo.cc';
const FROM_NAME = process.env.BREVO_FROM_NAME || "Mithamo's Portfolio";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

// Brevo sets each attachment's Content-ID to its file name, so `cid:<name>`
// in the HTML renders the logo inline.
export const EMAIL_LOGO_ATTACHMENT_NAME = 'portfolio-logo.png';
export const EMAIL_LOGO_CID_SRC = `cid:${EMAIL_LOGO_ATTACHMENT_NAME}`;

let logoPromise: Promise<Buffer | null> | null = null;
function emailLogo() {
  logoPromise ??= readFile(path.join(__dirname, '../assets', EMAIL_LOGO_ATTACHMENT_NAME)).catch(() => null);
  return logoPromise;
}

export function isEmailConfigured(): boolean {
  return Boolean(BREVO_API_KEY);
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function sendEmail(
  to: string,
  subject: string,
  htmlContent: string,
  attachments?: { name: string; content: Buffer }[],
): Promise<void> {
  if (!BREVO_API_KEY) {
    console.warn('BREVO_API_KEY not set — skipping email to', to);
    return;
  }
  const allAttachments = [...(attachments ?? [])];
  if (htmlContent.includes(EMAIL_LOGO_CID_SRC)) {
    const logo = await emailLogo();
    if (logo) allAttachments.push({ name: EMAIL_LOGO_ATTACHMENT_NAME, content: logo });
    else console.warn('Email logo file missing; sending without inline logo.');
  }
  const api = new TransactionalEmailsApi();
  api.setApiKey(0, BREVO_API_KEY);
  const mail = new SendSmtpEmail();
  mail.subject = subject;
  mail.htmlContent = htmlContent;
  mail.sender = { name: FROM_NAME, email: FROM_EMAIL };
  mail.to = [{ email: to }];
  mail.replyTo = { email: FROM_EMAIL, name: FROM_NAME };
  if (allAttachments.length) {
    mail.attachment = allAttachments.map((file) => ({
      name: file.name,
      content: file.content.toString('base64'),
    }));
  }
  await api.sendTransacEmail(mail);
}

export function baseEmailTemplate(title: string, bodyHtml: string): string {
  return `<!doctype html>
<html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
<body style="font-family:Arial,sans-serif;background:#f6f6f6;color:#272727;padding:24px;margin:0;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;border:1px solid #e7e7e7;overflow:hidden;">
    <div style="background:#0e0e0e;color:#f6f6f6;padding:32px;text-align:center;">
      <div style="font-size:22px;font-weight:700;color:#a05a2c;">Mithamo Victor</div>
    </div>
    <div style="padding:32px;">
      <h2 style="margin-top:0;color:#0e0e0e;">${escapeHtml(title)}</h2>
      ${bodyHtml}
    </div>
    <div style="padding:20px 32px;border-top:1px solid #e7e7e7;color:#797979;font-size:12px;text-align:center;">
      &copy; ${new Date().getFullYear()} Victor Mithamo &middot; <a href="${SITE_URL}" style="color:#a05a2c;">${SITE_URL}</a>
    </div>
  </div>
</body></html>`;
}

const BRAND = '#a05a2c';
const INK = '#0e0e0e';
const MUTED = '#797979';
const BORDER = '#e7e7e7';
const SURFACE = '#f6f6f6';

/**
 * Branded HTML wrapper (dgmc/portal renderEmail style): white card on a soft
 * surface, brand header, optional CTA button with fallback link, footer.
 */
export function renderEmail({
  title,
  body,
  buttonLabel,
  buttonUrl,
}: {
  title: string;
  body: string;
  buttonLabel?: string;
  buttonUrl?: string;
}): string {
  const button =
    buttonLabel && buttonUrl
      ? `<tr><td align="center" style="padding:8px 0 4px">
          <a href="${buttonUrl}" style="display:inline-block;background:${BRAND};color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;padding:13px 28px;border-radius:10px">${escapeHtml(buttonLabel)}</a>
        </td></tr>
        <tr><td style="padding:10px 36px 0">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="email-surface" style="background:${SURFACE};border:1px solid ${BORDER};border-radius:8px">
            <tr><td class="email-muted" style="padding:10px 14px;font-size:11px;color:${MUTED};word-break:break-all">Button not working? Paste this link into your browser:<br/><a href="${buttonUrl}" style="color:${BRAND};word-break:break-all">${buttonUrl}</a></td></tr>
          </table>
        </td></tr>`
      : '';

  return `<!DOCTYPE html>
<html><head>
<meta name="color-scheme" content="light dark"/>
<meta name="supported-color-schemes" content="light dark"/>
<style>
  @media (prefers-color-scheme: dark) {
    .email-bg { background:${INK} !important; }
    .email-card { background:#1c1c1c !important; border-color:#333333 !important; }
    .email-ink { color:#f6f6f6 !important; }
    .email-muted { color:#999999 !important; }
    .email-surface { background:#242424 !important; border-color:#333333 !important; }
    .email-header { background:#000000 !important; }
  }
</style>
</head><body class="email-bg" style="margin:0;padding:0;background:${SURFACE};font-family:Arial,Helvetica,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="email-bg" style="background:${SURFACE};padding:32px 12px">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" class="email-card" style="max-width:560px;width:100%;background:#FFFFFF;border:1px solid ${BORDER};border-radius:14px;overflow:hidden">
        <tr><td align="center" class="email-header" style="padding:20px 32px;background:${INK}">
          <span style="display:inline-block;background:#ffffff;border-radius:10px;padding:8px 16px">
            <img src="${EMAIL_LOGO_CID_SRC}" alt="Mithamo Victor" width="140" style="display:block;max-width:140px;height:auto" />
          </span>
        </td></tr>
        <tr><td style="padding:12px 36px 4px">
          <h1 class="email-ink" style="margin:0 0 14px;font-size:20px;color:${INK};font-weight:700">${escapeHtml(title)}</h1>
          <div class="email-ink" style="font-size:14px;line-height:1.65;color:${INK}">${body}</div>
        </td></tr>
        ${button}
        <tr><td align="center" style="padding:20px 36px 28px">
          <p class="email-muted" style="margin:0;font-size:12px;color:${MUTED}">&copy; ${new Date().getFullYear()} Victor Mithamo &middot; <a href="${SITE_URL}" style="color:${BRAND}">${SITE_URL}</a></p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}
