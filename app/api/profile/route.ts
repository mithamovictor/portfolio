import { NextRequest, NextResponse } from 'next/server';
import connectDB, { isUuid } from '@/lib/db';
import { User } from '@/lib/models';
import { getSession, verifyPassword, hashPassword, createToken, setAuthCookie } from '@/lib/auth';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * PUT /api/profile — update the logged-in admin's profile.
 *
 * Body: { name?, email?, currentPassword?, newPassword? }
 * - name/email can be updated freely.
 * - Password changes REQUIRE currentPassword (verified against the
 *   stored argon2 hash) plus a newPassword of >= 8 chars.
 * - If the email changes we re-issue the JWT cookie so the session
 *   reflects the new address immediately.
 */
export async function PUT(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Not authenticated.' }, { status: 401 });

    const { name, email, currentPassword, newPassword } = await req.json();

    const dataSource = await connectDB();
    const userRepo = dataSource.getRepository(User);
    if (!isUuid(session.sub)) return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    const user = await userRepo.findOne({ where: { _id: session.sub } });
    if (!user) return NextResponse.json({ error: 'User not found.' }, { status: 404 });

    const wantsPasswordChange = Boolean(newPassword);
    if (wantsPasswordChange) {
      if (!currentPassword || !(await verifyPassword(String(currentPassword), user.passwordHash))) {
        return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 403 });
      }
      if (String(newPassword).length < 8) {
        return NextResponse.json({ error: 'New password must be at least 8 characters.' }, { status: 400 });
      }
      user.passwordHash = await hashPassword(String(newPassword));
    }

    if (name !== undefined) {
      const cleanName = String(name).trim();
      if (!cleanName) return NextResponse.json({ error: 'Name cannot be empty.' }, { status: 400 });
      user.name = cleanName;
    }

    let emailChanged = false;
    if (email !== undefined) {
      const cleanEmail = String(email).trim().toLowerCase();
      if (!EMAIL_RE.test(cleanEmail)) {
        return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
      }
      if (cleanEmail !== user.email) {
        // Ensure no other account already uses this email
        const taken = await userRepo.findOne({ where: { email: cleanEmail } });
        if (taken && taken._id !== user._id) {
          return NextResponse.json({ error: 'That email is already in use.' }, { status: 409 });
        }
        user.email = cleanEmail;
        emailChanged = true;
      }
    }

    await userRepo.save(user);

    // Re-issue the session token when the email changed so getSession()
    // returns the fresh address everywhere.
    if (emailChanged) {
      const token = await createToken(user._id!.toString(), user.email);
      await setAuthCookie(token);
    }

    return NextResponse.json({ ok: true, email: user.email, name: user.name });
  } catch (e) {
    console.error('Profile update error:', e);
    return NextResponse.json({ error: 'Could not update profile.' }, { status: 500 });
  }
}
