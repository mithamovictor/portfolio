import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { logException } from '@portfolio/shared';
import type { Request, Response } from 'express';

/**
 * Global exception filter — logs every unhandled exception as a structured
 * JSON event, then delegates to Nest's default HTTP exception response.
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<Request>();
    const res = ctx.getResponse<Response>();

    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    if (status >= 500) {
      logException(exception, {
        traceId: req.headers['x-trace-id'],
        method: req.method,
        path: req.originalUrl?.split('?')[0] ?? req.path,
        statusCode: status,
        event: 'http.request.error',
      });
    }

    if (exception instanceof HttpException) {
      res.status(status).json(exception.getResponse());
      return;
    }
    res.status(status).json({ statusCode: status, message: 'Internal server error' });
  }
}
