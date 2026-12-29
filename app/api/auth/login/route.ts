import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { User } from '@/lib/models';
import { createToken, setAuthCookie, verifyPassword } from '@/lib/auth';

/**
 * POST /api/auth/login — portal login.
 * Verifies email+password against the User collection and sets an
 * httpOnly JWT cookie (never exposed to client JS).
 */
export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const dataSource = await connectDB();
    const user = await dataSource.getRepository(User).findOne({
      where: { email: String(email).toLowerCase().trim() },
    });
    if (!user || !(await verifyPassword(String(password), user.passwordHash))) {
      // Generic message — don't reveal whether the email exists
      return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
    }

    const token = await createToken(user._id.toString(), user.email);
    await setAuthCookie(token);

    return NextResponse.json({ ok: true, name: user.name });
  } catch (e) {
    console.error('Login error:', e);
    return NextResponse.json({ error: 'Login failed.' }, { status: 500 });
  }
}
