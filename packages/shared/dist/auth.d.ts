export declare const AUTH_COOKIE = 'vm_auth';
export declare function hashPassword(password: string): Promise<string>;
export declare function verifyPassword(password: string, hash: string): Promise<boolean>;
export declare function createToken(userId: string, email: string): Promise<string>;
export declare function verifyToken(token: string): Promise<{
  sub: string;
  email: string;
} | null>;
export interface Session {
  sub: string;
  email: string;
}
