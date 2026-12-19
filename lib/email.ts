import { TransactionalEmailsApi, SendSmtpEmail } from '@getbrevo/brevo';

const BREVO_API_KEY = process.env.BREVO_API_KEY;
const FROM_EMAIL = process.env.BREVO_FROM_EMAIL || 'hello@mithamo.cc';
const FROM_NAME = process.env.BREVO_FROM_NAME || "Mithamo's Portfolio";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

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

export async function sendEmail(to: string, subject: string, htmlContent: string): Promise<void> {
  if (!BREVO_API_KEY) {
    console.warn('BREVO_API_KEY not set — skipping email to', to);
    return;
  }
  const api = new TransactionalEmailsApi();
  api.setApiKey(0, BREVO_API_KEY);
  const mail = new SendSmtpEmail();
  mail.subject = subject;
  mail.htmlContent = htmlContent;
  mail.sender = { name: FROM_NAME, email: FROM_EMAIL };
  mail.to = [{ email: to }];
  mail.replyTo = { email: FROM_EMAIL, name: FROM_NAME };
  await api.sendTransacEmail(mail);
}

export function baseEmailTemplate(title: string, bodyHtml: string): string {
  return `<!doctype html>
<html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
<body style="font-family:Arial,sans-serif;background:#f6f6f6;color:#272727;padding:24px;margin:0;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;border:1px solid #e7e7e7;overflow:hidden;">
    <div style="background:#0e0e0e;color:#f6f6f6;padding:32px;text-align:center;">
      <div style="font-size:22px;font-weight:700;color:#f0523d;">Mithamo Victor</div>
    </div>
    <div style="padding:32px;">
      <h2 style="margin-top:0;color:#0e0e0e;">${escapeHtml(title)}</h2>
      ${bodyHtml}
    </div>
    <div style="padding:20px 32px;border-top:1px solid #e7e7e7;color:#797979;font-size:12px;text-align:center;">
      &copy; ${new Date().getFullYear()} Victor Mithamo &middot; <a href="${SITE_URL}" style="color:#f0523d;">${SITE_URL}</a>
    </div>
  </div>
</body></html>`;
}
