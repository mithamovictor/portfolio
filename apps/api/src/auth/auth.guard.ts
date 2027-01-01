import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';
import { AUTH_COOKIE, Session, verifyToken } from '@portfolio/shared';

export interface AuthedRequest extends Request {
  session?: Session | null;
}

/**
 * JWT guard for admin routes — reads the httpOnly `vm_auth` cookie and
 * verifies it. Attaches the decoded session to `req.session`.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthedRequest>();
    const token = req.cookies?.[AUTH_COOKIE] as string | undefined;
    const session = token ? await verifyToken(token) : null;
    if (!session) throw new UnauthorizedException({ error: 'Unauthorized.' });
    req.session = session;
    return true;
  }
}
