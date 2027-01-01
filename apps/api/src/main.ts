import 'reflect-metadata';
import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { logInfo } from '@portfolio/shared';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { requestLogging } from './logging/request-logging';
import { rateLimit } from './logging/rate-limit';
import { HttpExceptionFilter } from './logging/http-exception.filter';

async function bootstrap() {
  // rawBody is required for the Paystack webhook HMAC verification
  const app = await NestFactory.create(AppModule, { rawBody: true });
  app.setGlobalPrefix('api');
  app.use(cookieParser());
  app.use(rateLimit);
  app.use(requestLogging);
  app.useGlobalFilters(new HttpExceptionFilter());
  // The SPA is served same-origin via the web proxy in production; CORS is
  // only needed for local dev (Vite on :5173 → API on :3001).
  app.enableCors({ origin: true, credentials: true });
  const port = Number(process.env.API_PORT || 3001);
  await app.listen(port);
  logInfo('api.boot', { port, event: 'api.listening' });
}
void bootstrap();
