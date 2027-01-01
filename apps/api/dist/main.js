'use strict';
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, '__esModule', { value: true });
require('reflect-metadata');
const core_1 = require('@nestjs/core');
const common_1 = require('@nestjs/common');
const cookie_parser_1 = __importDefault(require('cookie-parser'));
const app_module_1 = require('./app.module');
async function bootstrap() {
  const app = await core_1.NestFactory.create(app_module_1.AppModule, { rawBody: true });
  app.setGlobalPrefix('api');
  app.use((0, cookie_parser_1.default)());
  app.useGlobalPipes(new common_1.ValidationPipe({ whitelist: false, transform: false }));
  app.enableCors({ origin: true, credentials: true });
  const port = Number(process.env.API_PORT || 3001);
  await app.listen(port);
  console.log(`[api] listening on :${port}`);
}
void bootstrap();
//# sourceMappingURL=main.js.map
