'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.isUuid = isUuid;
exports.getRepository = getRepository;
require('reflect-metadata');
const typeorm_1 = require('typeorm');
const models_1 = require('./models');
const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL && process.env.NODE_ENV === 'production') {
  console.warn('DATABASE_URL is not set — database features will be unavailable.');
}
const ENTITIES = [
  models_1.User,
  models_1.SiteContent,
  models_1.Project,
  models_1.ContactMessage,
  models_1.Purchase,
  models_1.CartOrder,
  models_1.BlogPost,
];
const cached = global.portfolioTypeORM ?? { dataSource: null, promise: null };
global.portfolioTypeORM = cached;
async function connectDB() {
  if (cached.dataSource?.isInitialized) return cached.dataSource;
  if (!cached.promise) {
    if (!DATABASE_URL) {
      throw new Error('DATABASE_URL is not configured.');
    }
    cached.promise = (async () => {
      const dataSource = new typeorm_1.DataSource({
        type: 'postgres',
        url: DATABASE_URL,
        entities: ENTITIES,
        synchronize: true,
        logging: process.env.TYPEORM_LOGGING === 'true',
      });
      await dataSource.initialize();
      cached.dataSource = dataSource;
      return dataSource;
    })();
  }
  return cached.promise;
}
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function isUuid(value) {
  return UUID_RE.test(value);
}
async function getRepository(entity) {
  const dataSource = await connectDB();
  return dataSource.getRepository(entity);
}
exports.default = connectDB;
