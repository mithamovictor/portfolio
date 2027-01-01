'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.isEmailConfigured = isEmailConfigured;
exports.sendEmail = sendEmail;
exports.baseEmailTemplate = baseEmailTemplate;
const brevo_1 = require('@getbrevo/brevo');
const BREVO_API_KEY = process.env.BREVO_API_KEY;
const FROM_EMAIL = process.env.BREVO_FROM_EMAIL || 'hello@mithamo.cc';
const FROM_NAME = process.env.BREVO_FROM_NAME || "Mithamo's Portfolio";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
function isEmailConfigured() {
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
async function sendEmail(to, subject, htmlContent) {
  if (!BREVO_API_KEY) {
    console.warn('BREVO_API_KEY not set — skipping email to', to);
    return;
  }
  const api = new brevo_1.TransactionalEmailsApi();
  api.setApiKey(0, BREVO_API_KEY);
  const mail = new brevo_1.SendSmtpEmail();
  mail.subject = subject;
  mail.htmlContent = htmlContent;
  mail.sender = { name: FROM_NAME, email: FROM_EMAIL };
  mail.to = [{ email: to }];
  mail.replyTo = { email: FROM_EMAIL, name: FROM_NAME };
  await api.sendTransacEmail(mail);
}
function baseEmailTemplate(title, bodyHtml) {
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
