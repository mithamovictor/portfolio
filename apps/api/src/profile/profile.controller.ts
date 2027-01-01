import { Body, Controller, Get, HttpException, HttpStatus, Post, Put, Req, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { User, hashPassword, verifyPassword, createToken, AUTH_COOKIE, isUuid } from '@portfolio/shared';
import { DbService } from '../db/db.service';
import { JwtAuthGuard, AuthedRequest } from '../auth/auth.guard';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: 60 * 60 * 24 * 7 * 1000,
};

/**
 * GET/PUT /api/profile — the logged-in admin's profile.
 * PUT body: { name?, email?, currentPassword?, newPassword? }
 * Password changes REQUIRE currentPassword (verified against the stored
 * argon2 hash) plus a newPassword of >= 8 chars. If the email changes we
 * re-issue the JWT cookie so the session reflects the new address.
 */
@Controller('profile')
@UseGuards(JwtAuthGuard)
export class ProfileController {
  constructor(private readonly db: DbService) {}

  @Get()
  async get(@Req() req: AuthedRequest) {
    const session = req.session!;
    if (!isUuid(session.sub)) throw new HttpException({ error: 'User not found.' }, HttpStatus.NOT_FOUND);
    const userRepo = await this.db.getRepository(User);
    const user = await userRepo.findOne({ where: { _id: session.sub } });
    if (!user) throw new HttpException({ error: 'User not found.' }, HttpStatus.NOT_FOUND);
    return { name: user.name, email: user.email };
  }

  @Put()
  async put(
    @Req() req: AuthedRequest,
    @Body() body: Record<string, unknown>,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const session = req.session!;
      const { name, email, currentPassword, newPassword } = body as {
        name?: string;
        email?: string;
        currentPassword?: string;
        newPassword?: string;
      };

      const userRepo = await this.db.getRepository(User);
      if (!isUuid(session.sub)) throw new HttpException({ error: 'User not found.' }, HttpStatus.NOT_FOUND);
      const user = await userRepo.findOne({ where: { _id: session.sub } });
      if (!user) throw new HttpException({ error: 'User not found.' }, HttpStatus.NOT_FOUND);

      const wantsPasswordChange = Boolean(newPassword);
      if (wantsPasswordChange) {
        if (!currentPassword || !(await verifyPassword(String(currentPassword), user.passwordHash))) {
          throw new HttpException({ error: 'Current password is incorrect.' }, HttpStatus.FORBIDDEN);
        }
        if (String(newPassword).length < 8) {
          throw new HttpException({ error: 'New password must be at least 8 characters.' }, HttpStatus.BAD_REQUEST);
        }
        user.passwordHash = await hashPassword(String(newPassword));
      }

      if (name !== undefined) {
        const cleanName = String(name).trim();
        if (!cleanName) throw new HttpException({ error: 'Name cannot be empty.' }, HttpStatus.BAD_REQUEST);
        user.name = cleanName;
      }

      let emailChanged = false;
      if (email !== undefined) {
        const cleanEmail = String(email).trim().toLowerCase();
        if (!EMAIL_RE.test(cleanEmail)) {
          throw new HttpException({ error: 'Enter a valid email address.' }, HttpStatus.BAD_REQUEST);
        }
        if (cleanEmail !== user.email) {
          const taken = await userRepo.findOne({ where: { email: cleanEmail } });
          if (taken && taken._id !== user._id) {
            throw new HttpException({ error: 'That email is already in use.' }, HttpStatus.CONFLICT);
          }
          user.email = cleanEmail;
          emailChanged = true;
        }
      }

      await userRepo.save(user);

      // Re-issue the session token when the email changed
      if (emailChanged) {
        const token = await createToken(user._id!.toString(), user.email);
        res.cookie(AUTH_COOKIE, token, COOKIE_OPTS);
      }

      return { ok: true, email: user.email, name: user.name };
    } catch (e) {
      if (e instanceof HttpException) throw e;
      console.error('Profile update error:', e);
      throw new HttpException({ error: 'Could not update profile.' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /** POST /api/profile/2fa — enable/disable email-OTP two-factor auth. */
  @Post('2fa')
  async set2fa(@Req() req: AuthedRequest, @Body() body: { enabled?: boolean }) {
    try {
      const session = req.session!;
      const userRepo = await this.db.getRepository(User);
      const user = await userRepo.findOne({ where: { _id: session.sub } });
      if (!user) throw new HttpException({ error: 'User not found.' }, HttpStatus.NOT_FOUND);
      user.twoFactorEnabled = Boolean(body?.enabled);
      await userRepo.save(user);
      return { ok: true, twoFactorEnabled: user.twoFactorEnabled };
    } catch (e) {
      if (e instanceof HttpException) throw e;
      console.error('2FA update error:', e);
      throw new HttpException({ error: 'Could not update 2FA setting.' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
