import { Injectable } from '@nestjs/common';
import { createHash, randomInt } from 'crypto';
import {
  AUTH_COOKIE,
  Session,
  User,
  baseEmailTemplate,
  createPendingToken,
  createToken,
  hashPassword,
  sendEmail,
  verifyPassword,
  verifyPendingToken,
  verifyToken,
} from '@portfolio/shared';
import { DbService } from '../db/db.service';

/** Cooloff (seconds) applied after each consecutive failed password attempt. */
const COOL_OFF_SECONDS = [10, 20, 30, 60, 300];
/** Wrong attempts tolerated before the account is BLOCKED. */
const MAX_FAILED_ATTEMPTS = 5;
const OTP_TTL_MS = 5 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

export type LoginResult =
  | { kind: 'ok'; token: string; name: string }
  | { kind: 'otp'; pendingToken: string }
  | { kind: 'reset-required' }
  | { kind: 'invalid' }
  | { kind: 'blocked' }
  | { kind: 'cooloff'; retryAfterSec: number };

@Injectable()
export class AuthService {
  constructor(private readonly db: DbService) {}

  cookieName() {
    return AUTH_COOKIE;
  }

  async login(email: string, password: string): Promise<LoginResult> {
    const userRepo = await this.db.getRepository(User);
    const user = await userRepo.findOne({ where: { email: email.toLowerCase().trim() } });
    if (!user) return { kind: 'invalid' };

    if (user.status === 'blocked') return { kind: 'blocked' };

    if (user.cooloffUntil && user.cooloffUntil.getTime() > Date.now()) {
      return { kind: 'cooloff', retryAfterSec: Math.ceil((user.cooloffUntil.getTime() - Date.now()) / 1000) };
    }

    if (!(await verifyPassword(password, user.passwordHash))) {
      await this.registerFailedAttempt(user);
      return { kind: 'invalid' };
    }

    // Successful password — clear failure state.
    if (user.failedAttempts !== 0 || user.cooloffUntil) {
      user.failedAttempts = 0;
      user.cooloffUntil = null;
      await userRepo.save(user);
    }

    if (user.mustResetPassword) return { kind: 'reset-required' };

    if (user.twoFactorEnabled) {
      const pendingToken = await this.issueOtp(user, 'login');
      return { kind: 'otp', pendingToken };
    }

    const token = await createToken(user._id.toString(), user.email);
    return { kind: 'ok', token, name: user.name };
  }

  /** Verify the email OTP after password auth; returns the session JWT. */
  async verifyLoginOtp(pendingToken: string, otp: string): Promise<{ token: string; name: string } | null> {
    const pending = await verifyPendingToken(pendingToken, 'otp-login');
    if (!pending) return null;
    const userRepo = await this.db.getRepository(User);
    const user = await userRepo.findOne({ where: { _id: pending.sub } });
    if (!user || user.status === 'blocked') return null;
    if (!(await this.checkOtp(user, otp, 'login'))) return null;
    const token = await createToken(user._id.toString(), user.email);
    return { token, name: user.name };
  }

  /** Step 1 of password reset — always succeeds silently (no user enumeration). */
  async requestPasswordReset(email: string): Promise<void> {
    const userRepo = await this.db.getRepository(User);
    const user = await userRepo.findOne({ where: { email: email.toLowerCase().trim() } });
    if (!user || user.status === 'blocked') return;
    await this.issueOtp(user, 'reset');
  }

  /** Step 2 — verify OTP and set a new password; clears reset requirement. */
  async confirmPasswordReset(email: string, otp: string, newPassword: string): Promise<boolean> {
    if (newPassword.length < 8) return false;
    const userRepo = await this.db.getRepository(User);
    const user = await userRepo.findOne({ where: { email: email.toLowerCase().trim() } });
    if (!user || user.status === 'blocked') return false;
    if (!(await this.checkOtp(user, otp, 'reset'))) return false;
    user.passwordHash = await hashPassword(newPassword);
    user.mustResetPassword = false;
    user.failedAttempts = 0;
    user.cooloffUntil = null;
    user.otpHash = null;
    user.otpExpiresAt = null;
    user.otpAttempts = 0;
    await userRepo.save(user);
    return true;
  }

  async session(token: string | undefined): Promise<Session | null> {
    if (!token) return null;
    return verifyToken(token);
  }

  /* ------------------------------- internals ------------------------------- */

  private async registerFailedAttempt(user: User): Promise<void> {
    const userRepo = await this.db.getRepository(User);
    user.failedAttempts += 1;
    if (user.failedAttempts > MAX_FAILED_ATTEMPTS) {
      user.status = 'blocked';
      user.mustResetPassword = true;
      user.cooloffUntil = null;
    } else {
      const seconds = COOL_OFF_SECONDS[Math.min(user.failedAttempts - 1, COOL_OFF_SECONDS.length - 1)];
      user.cooloffUntil = new Date(Date.now() + seconds * 1000);
    }
    await userRepo.save(user);
  }

  /** Generate + store + email a 6-digit OTP. Returns a pending JWT for login flow. */
  private async issueOtp(user: User, purpose: 'login' | 'reset'): Promise<string> {
    const userRepo = await this.db.getRepository(User);
    const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
    user.otpHash = hashOtp(code);
    user.otpPurpose = purpose;
    user.otpExpiresAt = new Date(Date.now() + OTP_TTL_MS);
    user.otpAttempts = 0;
    await userRepo.save(user);

    const subject = purpose === 'login' ? 'Your portfolio login code' : 'Your portfolio password reset code';
    const intro =
      purpose === 'login'
        ? 'Use this code to complete your sign-in. It expires in 5 minutes.'
        : 'Use this code to reset your portal password. It expires in 5 minutes.';
    await sendEmail(
      user.email,
      subject,
      baseEmailTemplate(
        subject,
        `<p>${intro}</p><p style="font-size:32px;font-weight:700;letter-spacing:8px;color:#0e0e0e;">${code}</p>`,
      ),
    );

    return createPendingToken(user._id.toString(), user.email, purpose === 'login' ? 'otp-login' : 'reset');
  }

  private async checkOtp(user: User, otp: string, purpose: 'login' | 'reset'): Promise<boolean> {
    const userRepo = await this.db.getRepository(User);
    if (user.otpPurpose !== purpose || !user.otpHash || !user.otpExpiresAt) return false;
    if (user.otpExpiresAt.getTime() < Date.now()) return false;
    if (user.otpAttempts >= MAX_OTP_ATTEMPTS) return false;
    user.otpAttempts += 1;
    const ok = user.otpHash === hashOtp(otp.trim());
    if (ok) {
      user.otpHash = null;
      user.otpExpiresAt = null;
      user.otpAttempts = 0;
      user.otpPurpose = null;
    }
    await userRepo.save(user);
    return ok;
  }
}

function hashOtp(code: string): string {
  return createHash('sha256').update(`portfolio-otp:${code}`).digest('hex');
}
