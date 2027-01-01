'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.isPaystackConfigured = isPaystackConfigured;
exports.initializeTransaction = initializeTransaction;
exports.verifyTransaction = verifyTransaction;
exports.siteUrl = siteUrl;
const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY;
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
function isPaystackConfigured() {
  return Boolean(PAYSTACK_SECRET);
}
async function initializeTransaction(params) {
  if (!PAYSTACK_SECRET) throw new Error('Paystack is not configured');
  const res = await fetch('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${PAYSTACK_SECRET}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: params.email,
      amount: Math.round(params.amountUsd * 100), // Paystack uses cents
      currency: 'USD',
      reference: params.reference,
      callback_url: params.callbackUrl,
      metadata: params.metadata,
    }),
  });
  const json = await res.json();
  if (!json.status || !json.data) {
    throw new Error(json.message || 'Paystack initialization failed');
  }
  return { authorizationUrl: json.data.authorization_url, reference: json.data.reference };
}
async function verifyTransaction(reference) {
  if (!PAYSTACK_SECRET) throw new Error('Paystack is not configured');
  const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${PAYSTACK_SECRET}` },
  });
  const json = await res.json();
  if (!json.status || !json.data) return null;
  return json.data;
}
function siteUrl() {
  return SITE_URL;
}
