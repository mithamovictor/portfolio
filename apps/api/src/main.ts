import 'reflect-metadata';
import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  // rawBody is required for the Paystack webhook HMAC verification
  const app = await NestFactory.create(AppModule, { rawBody: true });
  app.setGlobalPrefix('api');
  app.use(cookieParser());
  // The SPA is served same-origin via the web proxy in production; CORS is
  // only needed for local dev (Vite on :5173 → API on :3001).
  app.enableCors({ origin: true, credentials: true });
  const port = Number(process.env.API_PORT || 3001);
  await app.listen(port);
  console.log(`[api] listening on :${port}`);
}
void bootstrap();
