'use strict';
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.getSiteContent = getSiteContent;
const db_1 = __importDefault(require('./db'));
const models_1 = require('./models');
/**
 * Read the site content row. On app boot the seed inserts
 * DEFAULT_SITE_CONTENT into Postgres, so all fields (hero copy,
 * contact details, stats, services) live in the DB and are editable via the
 * portal — there is no hardcoded fallback content beyond DEFAULT_SITE_CONTENT.
 *
 * If Postgres is unreachable (e.g. static build without DATABASE_URL), we return
 * DEFAULT_SITE_CONTENT so pages still render with sensible copy.
 */
async function getSiteContent() {
  try {
    const dataSource = await (0, db_1.default)();
    const content = await dataSource.getRepository(models_1.SiteContent).findOne({ where: { key: 'main' } });
    return content ?? { ...models_1.DEFAULT_SITE_CONTENT, updatedAt: new Date() };
  } catch (e) {
    console.error('getSiteContent failed, using defaults:', e);
    return { ...models_1.DEFAULT_SITE_CONTENT, updatedAt: new Date() };
  }
}
