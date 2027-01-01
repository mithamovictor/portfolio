#!/usr/bin/env node
/**
 * Dispatches test emails for every auth template — run from repo root:
 *   node --env-file=.env scripts/send-test-emails.mjs [recipient]
 * Defaults to PORTFOLIO_OWNER_EMAIL (fallback ADMIN_EMAIL) from .env.
 */
import { sendEmail, renderEmail, isEmailConfigured } from '../packages/shared/dist/email.js';

const to = process.argv[2] || process.env.PORTFOLIO_OWNER_EMAIL || process.env.ADMIN_EMAIL;
if (!to) {
  console.error('No recipient — pass an email arg or set PORTFOLIO_OWNER_EMAIL/ADMIN_EMAIL.');
  process.exit(1);
}
if (!isEmailConfigured()) {
  console.error('BREVO_API_KEY is not set — emails will be skipped.');
  process.exit(1);
}

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://mithamo.cc').replace(/\/+$/, '');
const results = [];
const track = async (label, promise) => {
  try {
    await promise;
    results.push(`${label}: sent`);
  } catch (error) {
    results.push(`${label}: FAILED ${error instanceof Error ? error.message : error}`);
  }
};

// 1. Login OTP code
await track('login OTP', sendEmail({
  to,
  subject: 'Your portfolio login code',
  html: renderEmail({
    title: 'Your sign-in code',
    body: `<p>Use this code to complete your sign-in to the Mithamo Victor portal. It expires in 5 minutes.</p><p style="font-size:32px;font-weight:700;letter-spacing:8px;margin:16px 0">483920</p><p>If you did not try to sign in, you can ignore this email.</p>`,
  }),
}));

// 2. Password reset OTP
await track('password reset OTP', sendEmail({
  to,
  subject: 'Your portfolio password reset code',
  html: renderEmail({
    title: 'Password reset',
    body: `<p>We received a request to reset your portal password. Use this code within 5 minutes:</p><p style="font-size:32px;font-weight:700;letter-spacing:8px;margin:16px 0">731204</p><p>If you did not request this, you can ignore this email.</p>`,
  }),
}));

// 3. Welcome / set-password style
await track('welcome', sendEmail({
  to,
  subject: 'Welcome to the Mithamo Victor portal',
  html: renderEmail({
    title: 'Welcome aboard',
    body: `<p>Hi there,</p><p>Your portal account is ready. Sign in with your email and password — if you have two-factor authentication enabled, we will email you a verification code.</p>`,
    buttonLabel: 'Open portal',
    buttonUrl: `${siteUrl}/portal/login`,
  }),
}));

// 4. Account blocked alert
await track('account blocked', sendEmail({
  to,
  subject: 'Your portfolio account has been blocked',
  html: renderEmail({
    title: 'Account blocked',
    body: `<p>We detected repeated failed sign-in attempts on your portal account and have blocked it as a precaution.</p><p>To regain access, an administrator must reactivate the account, after which you will be required to reset your password.</p>`,
    buttonLabel: 'Contact support',
    buttonUrl: `mailto:${process.env.BREVO_FROM_EMAIL || 'hello@mithamo.cc'}`,
  }),
}));

console.log(`Test emails dispatched to ${to}:`);
for (const r of results) console.log(` - ${r}`);
