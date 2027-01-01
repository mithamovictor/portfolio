export declare function isPaystackConfigured(): boolean;
export declare function initializeTransaction(params: {
  email: string;
  amountUsd: number;
  reference: string;
  callbackUrl: string;
  metadata?: Record<string, unknown>;
}): Promise<{
  authorizationUrl: string;
  reference: string;
}>;
export declare function verifyTransaction(reference: string): Promise<{
  status: string;
  reference: string;
  amount: number;
  currency: string;
  metadata?: Record<string, unknown>;
} | null>;
export declare function siteUrl(): string;
