import { Injectable } from '@nestjs/common';
import { AUTH_COOKIE, Session, User, createToken, verifyToken, verifyPassword } from '@portfolio/shared';
import { DbService } from '../db/db.service';

@Injectable()
export class AuthService {
  constructor(private readonly db: DbService) {}

  cookieName() {
    return AUTH_COOKIE;
  }

  async login(email: string, password: string): Promise<{ token: string; name: string } | null> {
    const userRepo = await this.db.getRepository(User);
    const user = await userRepo.findOne({ where: { email: email.toLowerCase().trim() } });
    if (!user || !(await verifyPassword(password, user.passwordHash))) return null;
    const token = await createToken(user._id.toString(), user.email);
    return { token, name: user.name };
  }

  async session(token: string | undefined): Promise<Session | null> {
    if (!token) return null;
    return verifyToken(token);
  }
}
