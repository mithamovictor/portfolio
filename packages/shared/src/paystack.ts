const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY;
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export function isPaystackConfigured(): boolean {
  return Boolean(PAYSTACK_SECRET);
}

interface PaystackInitResponse {
  status: boolean;
  message: string;
  data?: { authorization_url: string; access_code: string; reference: string };
}

export async function initializeTransaction(params: {
  email: string;
  amountUsd: number; // whole US dollars
  reference: string;
  callbackUrl: string;
  metadata?: Record<string, unknown>;
}): Promise<{ authorizationUrl: string; reference: string }> {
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
  const json = (await res.json()) as PaystackInitResponse;
  if (!json.status || !json.data) {
    throw new Error(json.message || 'Paystack initialization failed');
  }
  return { authorizationUrl: json.data.authorization_url, reference: json.data.reference };
}

interface PaystackVerifyResponse {
  status: boolean;
  data?: {
    status: string;
    reference: string;
    amount: number;
    currency: string;
    metadata?: Record<string, unknown>;
  };
  message?: string;
}

export async function verifyTransaction(reference: string) {
  if (!PAYSTACK_SECRET) throw new Error('Paystack is not configured');
  const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${PAYSTACK_SECRET}` },
  });
  const json = (await res.json()) as PaystackVerifyResponse;
  if (!json.status || !json.data) return null;
  return json.data;
}

export function siteUrl(): string {
  return SITE_URL;
}
