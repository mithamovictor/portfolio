import { Controller, Get } from '@nestjs/common';

/**
 * GET /api/config — public runtime config for the SPA (values that used
 * to be NEXT_PUBLIC_* build-time vars or server-only env).
 */
@Controller('config')
export class ConfigController {
  @Get()
  config() {
    return {
      inactivityTimeoutMs: Number(process.env.INACTIVITY_TIMEOUT_MS) || 60_000,
    };
  }
}
