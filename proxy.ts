import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

/**
 * Edge proxy (Next.js 16 replacement for middleware) — guards /portal/* routes (except /portal/login).
 * Verifies the httpOnly JWT cookie. Page-level checks in the portal
 * layout provide a second layer via getSession().
 */
const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'dev-insecure-secret-change-me');

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Public portal route
  if (pathname === '/portal/login') return NextResponse.next();

  const token = req.cookies.get('vm_auth')?.value;
  if (!token) {
    const url = req.nextUrl.clone();
    url.pathname = '/portal/login';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }

  try {
    await jwtVerify(token, secret);
    return NextResponse.next();
  } catch {
    const url = req.nextUrl.clone();
    url.pathname = '/portal/login';
    return NextResponse.redirect(url);
  }
}

export const config = {
  matcher: ['/portal/:path*'],
};
