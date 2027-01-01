'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.AUTH_COOKIE = void 0;
exports.hashPassword = hashPassword;
exports.verifyPassword = verifyPassword;
exports.createToken = createToken;
exports.verifyToken = verifyToken;
const jose_1 = require('jose');
const argon2_1 = require('@node-rs/argon2');
exports.AUTH_COOKIE = 'vm_auth';
const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'dev-insecure-secret-change-me');
async function hashPassword(password) {
  return (0, argon2_1.hash)(password);
}
async function verifyPassword(password, hash) {
  try {
    return await (0, argon2_1.verify)(hash, password);
  } catch {
    return false;
  }
}
async function createToken(userId, email) {
  return new jose_1.SignJWT({ sub: userId, email })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret);
}
async function verifyToken(token) {
  try {
    const { payload } = await (0, jose_1.jwtVerify)(token, secret);
    return { sub: payload.sub, email: payload.email };
  } catch {
    return null;
  }
}
