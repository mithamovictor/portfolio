import { SignJWT, jwtVerify } from 'jose';
import { hash as argon2Hash, verify as argon2Verify } from '@node-rs/argon2';

export const AUTH_COOKIE = 'vm_auth';
const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'dev-insecure-secret-change-me');

export async function hashPassword(password: string): Promise<string> {
  return argon2Hash(password);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  try {
    return await argon2Verify(hash, password);
  } catch {
    return false;
  }
}

export async function createToken(userId: string, email: string): Promise<string> {
  return new SignJWT({ sub: userId, email })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret);
}

export async function verifyToken(token: string): Promise<{ sub: string; email: string } | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    return { sub: payload.sub as string, email: payload.email as string };
  } catch {
    return null;
  }
}

export interface Session {
  sub: string;
  email: string;
}

/** Short-lived token proving password verification, scoped to a flow purpose. */
export async function createPendingToken(
  userId: string,
  email: string,
  purpose: 'otp-login' | 'reset',
): Promise<string> {
  return new SignJWT({ sub: userId, email, purpose })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('10m')
    .sign(secret);
}

export async function verifyPendingToken(
  token: string,
  purpose: 'otp-login' | 'reset',
): Promise<{ sub: string; email: string } | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    if (payload.purpose !== purpose) return null;
    return { sub: payload.sub as string, email: payload.email as string };
  } catch {
    return null;
  }
}
