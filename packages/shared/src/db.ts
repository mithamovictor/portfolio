import 'reflect-metadata';
import { DataSource, EntityTarget, ObjectLiteral, Repository } from 'typeorm';
import { BlogPost, CartOrder, ContactMessage, Project, Purchase, SiteContent, User } from './models';
import { StructuredTypeOrmLogger } from './typeorm-logger';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL && process.env.NODE_ENV === 'production') {
  console.warn('DATABASE_URL is not set — database features will be unavailable.');
}

const ENTITIES = [User, SiteContent, Project, ContactMessage, Purchase, CartOrder, BlogPost];

interface TypeORMCache {
  dataSource: DataSource | null;
  promise: Promise<DataSource> | null;
}

declare global {
  var portfolioTypeORM: TypeORMCache | undefined;
}

const cached: TypeORMCache = global.portfolioTypeORM ?? { dataSource: null, promise: null };
global.portfolioTypeORM = cached;

async function connectDB(): Promise<DataSource> {
  if (cached.dataSource?.isInitialized) return cached.dataSource;
  if (!cached.promise) {
    if (!DATABASE_URL) {
      throw new Error('DATABASE_URL is not configured.');
    }

    cached.promise = (async () => {
      const dataSource = new DataSource({
        type: 'postgres',
        url: DATABASE_URL,
        entities: ENTITIES,
        synchronize: true,
        logging: process.env.TYPEORM_LOGGING === 'true',
        logger: process.env.TYPEORM_LOGGING === 'true' ? new StructuredTypeOrmLogger() : undefined,
      });
      await dataSource.initialize();
      cached.dataSource = dataSource;
      return dataSource;
    })();
  }

  return cached.promise;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_RE.test(value);
}

export async function getRepository<Entity extends ObjectLiteral>(
  entity: EntityTarget<Entity>,
): Promise<Repository<Entity>> {
  const dataSource = await connectDB();
  return dataSource.getRepository(entity);
}

export default connectDB;
