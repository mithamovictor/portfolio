import { randomUUID } from 'crypto';
import { logInfo } from '@portfolio/shared';
import type { NextFunction, Request, Response } from 'express';

/**
 * Structured HTTP request logging — one JSON event per request with a traceId,
 * matching the dgmc/portal logging standard. Picked up by promtail → Loki.
 */
export function requestLogging(req: Request, res: Response, next: NextFunction) {
  const traceId = randomUUID();
  res.setHeader('x-trace-id', traceId);
  const started = Date.now();

  res.on('finish', () => {
    logInfo('http.request', {
      traceId,
      method: req.method,
      path: req.originalUrl?.split('?')[0] ?? req.path,
      statusCode: res.statusCode,
      durationMs: Date.now() - started,
      remoteAddress: req.ip,
    });
  });

  next();
}
