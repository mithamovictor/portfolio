import type { NextFunction, Request, Response } from 'express';
import { logWarn } from '@portfolio/shared';

/**
 * In-memory sliding-window rate limiter.
 * - Global: RATE_LIMIT_MAX requests per RATE_LIMIT_WINDOW_MS per IP (default 300/min).
 * - Auth endpoints (/api/auth/*): stricter AUTH_RATE_LIMIT_MAX (default 30/min).
 */
const WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS || 60_000);
const GLOBAL_MAX = Number(process.env.RATE_LIMIT_MAX || 300);
const AUTH_MAX = Number(process.env.AUTH_RATE_LIMIT_MAX || 30);

const hits = new Map<string, number[]>();

function check(ip: string, max: number): { ok: boolean; retryAfterSec: number } {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (list.length >= max) {
    const retryAfterSec = Math.ceil((list[0] + WINDOW_MS - now) / 1000);
    hits.set(ip, list);
    return { ok: false, retryAfterSec };
  }
  list.push(now);
  hits.set(ip, list);
  return { ok: true, retryAfterSec: 0 };
}

// Periodically evict stale IPs so the map doesn't grow unbounded.
setInterval(() => {
  const now = Date.now();
  for (const [ip, list] of hits) {
    const fresh = list.filter((t) => now - t < WINDOW_MS);
    if (fresh.length === 0) hits.delete(ip);
    else hits.set(ip, fresh);
  }
}, WINDOW_MS).unref();

export function rateLimit(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const isAuth = req.path.startsWith('/api/auth/');
  const max = isAuth ? AUTH_MAX : GLOBAL_MAX;
  const { ok, retryAfterSec } = check(ip, max);
  if (!ok) {
    logWarn('http.rate_limited', { ip, path: req.path, retryAfterSec });
    res.setHeader('Retry-After', String(retryAfterSec));
    res.status(429).json({ error: 'Too many requests. Try again later.', retryAfterSec });
    return;
  }
  next();
}
