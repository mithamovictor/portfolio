import { Body, Controller, Get, HttpException, HttpStatus, Post, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import { AUTH_COOKIE } from '@portfolio/shared';
import { AuthService } from './auth.service';

const COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: 60 * 60 * 24 * 7 * 1000,
};

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  /** POST /api/auth/login — verify credentials, set httpOnly JWT cookie. */
  @Post('login')
  async login(@Body() body: { email?: string; password?: string }, @Res({ passthrough: true }) res: Response) {
    const email = String(body?.email || '');
    const password = String(body?.password || '');
    if (!email || !password) {
      throw new HttpException({ error: 'Email and password are required.' }, HttpStatus.BAD_REQUEST);
    }
    try {
      const result = await this.auth.login(email, password);
      switch (result.kind) {
        case 'ok':
          res.cookie(AUTH_COOKIE, result.token, COOKIE_OPTS);
          return { ok: true, name: result.name };
        case 'otp':
          return { otpRequired: true, pendingToken: result.pendingToken };
        case 'reset-required':
          return { resetRequired: true };
        case 'blocked':
          throw new HttpException({ error: 'Account blocked. Contact the administrator.' }, HttpStatus.FORBIDDEN);
        case 'cooloff':
          throw new HttpException(
            { error: 'Too many failed attempts. Try again later.', retryAfterSec: result.retryAfterSec },
            HttpStatus.TOO_MANY_REQUESTS,
          );
        default:
          // Generic message — don't reveal whether the email exists
          throw new HttpException({ error: 'Invalid credentials.' }, HttpStatus.UNAUTHORIZED);
      }
    } catch (e) {
      if (e instanceof HttpException) throw e;
      console.error('Login error:', e);
      throw new HttpException({ error: 'Login failed.' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /** POST /api/auth/login/otp — second factor: verify email OTP, set cookie. */
  @Post('login/otp')
  async loginOtp(@Body() body: { pendingToken?: string; otp?: string }, @Res({ passthrough: true }) res: Response) {
    const pendingToken = String(body?.pendingToken || '');
    const otp = String(body?.otp || '');
    if (!pendingToken || !otp) {
      throw new HttpException({ error: 'pendingToken and otp are required.' }, HttpStatus.BAD_REQUEST);
    }
    const result = await this.auth.verifyLoginOtp(pendingToken, otp);
    if (!result) throw new HttpException({ error: 'Invalid or expired code.' }, HttpStatus.UNAUTHORIZED);
    res.cookie(AUTH_COOKIE, result.token, COOKIE_OPTS);
    return { ok: true, name: result.name };
  }

  /** POST /api/auth/reset-password/request — emails a reset OTP (silent). */
  @Post('reset-password/request')
  async resetRequest(@Body() body: { email?: string }) {
    await this.auth.requestPasswordReset(String(body?.email || ''));
    return { ok: true };
  }

  /** POST /api/auth/reset-password/confirm — verify OTP + set new password. */
  @Post('reset-password/confirm')
  async resetConfirm(@Body() body: { email?: string; otp?: string; newPassword?: string }) {
    const email = String(body?.email || '');
    const otp = String(body?.otp || '');
    const newPassword = String(body?.newPassword || '');
    if (!email || !otp || !newPassword) {
      throw new HttpException({ error: 'email, otp and newPassword are required.' }, HttpStatus.BAD_REQUEST);
    }
    const ok = await this.auth.confirmPasswordReset(email, otp, newPassword);
    if (!ok) throw new HttpException({ error: 'Invalid or expired code.' }, HttpStatus.UNAUTHORIZED);
    return { ok: true };
  }

  /** POST /api/auth/logout — clears the auth cookie. */
  @Post('logout')
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(AUTH_COOKIE, { path: '/' });
    return { ok: true };
  }

  /** GET /api/auth/session — current portal session (401 when absent). */
  @Get('session')
  async session(@Req() req: Request) {
    const session = await this.auth.session(req.cookies?.[AUTH_COOKIE]);
    if (!session) throw new HttpException({ authenticated: false }, HttpStatus.UNAUTHORIZED);
    return { authenticated: true, email: session.email };
  }
}
