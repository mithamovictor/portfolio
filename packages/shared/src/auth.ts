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
