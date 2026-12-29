import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';

/**
 * GET /api/auth/session — returns the current portal session (or 401).
 * Used by the client-side Header to decide whether to show the profile /
 * logout controls. Kept as an API route (not a server-component prop)
 * so public pages stay statically renderable.
 */
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });
  return NextResponse.json({ authenticated: true, email: session.email });
}
