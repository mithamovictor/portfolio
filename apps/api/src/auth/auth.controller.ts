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
      if (!result) {
        // Generic message — don't reveal whether the email exists
        throw new HttpException({ error: 'Invalid credentials.' }, HttpStatus.UNAUTHORIZED);
      }
      res.cookie(AUTH_COOKIE, result.token, COOKIE_OPTS);
      return { ok: true, name: result.name };
    } catch (e) {
      if (e instanceof HttpException) throw e;
      console.error('Login error:', e);
      throw new HttpException({ error: 'Login failed.' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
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
